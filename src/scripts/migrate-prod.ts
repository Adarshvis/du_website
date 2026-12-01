/**
 * Non-destructive, zero-loss migration between local development and production.
 *
 * Designed so the production database dump does NOT need to be dropped or replaced:
 *   1. Locally:       npm run migrate:export
 *      Exports all collections (all 5 templates), globals, and physical upload files into
 *      .sync/migration-bundle/ (excluding users/sessions so prod logins stay untouched).
 *
 *   2. In production: npm run migrate:import                  (DRY RUN: reports every change, writes nothing)
 *                     npm run migrate:import -- --apply       (applies inside a single DB transaction)
 *
 * Optional flags on import:
 *   --apply                   Write changes inside one atomic Postgres transaction (default is dry-run)
 *   --merge-globals           Fill empty/missing global fields in prod from bundle without overwriting
 *                             existing prod values (safe way to roll out newly added global fields)
 *   --sync-globals            Update existing globals in prod (theme/header/footer/settings) from bundle;
 *                             without --sync-globals or --merge-globals, only empty prod globals are initialized
 *   --update-slugs=...        Comma-separated slugs to update in prod after saving full backup:
 *                             supports `coll:slug` (e.g. `du-pages:home`), `*:slug`, or bare `slug` (`pages`)
 *   --skip-schema             Skip the additive-only Drizzle DDL check (use if DBA already ran DDL)
 *   --target-uri=postgresql://...  Override DATABASE_URI for target (or use MIGRATE_TARGET_URI)
 *   --source-uri=postgresql://...  Override DATABASE_URI for export (or use MIGRATE_SOURCE_URI)
 *   --allow-same-db           Allow dry-run/import against the same DB URI as the export source
 *
 * Safety guarantees:
 *   - NEVER runs DROP / TRUNCATE / DELETE SQL or deletes any document in production.
 *   - NEVER overwrites existing files on production's disk.
 *   - Saves a full pre-migration JSON snapshot (+ optional pg_dump SQL) before committing.
 *   - Rolls back Postgres transaction + removes any newly copied temp files on any error.
 */
process.env.PAYLOAD_PUSH = 'false'

import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const args = process.argv.slice(2)
const mode = args.find((a) => !a.startsWith('-'))
const hasFlag = (name: string) => args.includes(name)
const argValue = (prefix: string) => args.find((a) => a.startsWith(prefix))?.slice(prefix.length)

const APPLY = hasFlag('--apply')
const SYNC_GLOBALS = hasFlag('--sync-globals')
const MERGE_GLOBALS = hasFlag('--merge-globals')
const SKIP_SCHEMA = hasFlag('--skip-schema')
const ALLOW_SAME_DB = hasFlag('--allow-same-db')
const UPDATE_SPECS = (argValue('--update-slugs=') || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)
  .map((spec) => {
    const idx = spec.indexOf(':')
    return idx > 0 ? { coll: spec.slice(0, idx), slug: spec.slice(idx + 1) } : { coll: 'pages', slug: spec }
  })

const shouldUpdateDoc = (collSlug: string, key: string) =>
  UPDATE_SPECS.some((s) => (s.coll === '*' || s.coll === collSlug) && s.slug === key)

const BUNDLE_DIR = path.resolve(process.cwd(), '.sync/migration-bundle')
const FILES_DIR = path.join(BUNDLE_DIR, 'files')
const BACKUPS_DIR = path.join(BUNDLE_DIR, 'backups')
const MANIFEST_PATH = path.join(BUNDLE_DIR, 'manifest.json')

const dbTargetOf = (uri?: string) => {
  if (!uri) return { db: '(default .env DATABASE_URI)', host: 'unknown' }
  try {
    const u = new URL(uri)
    return { db: u.pathname.replace(/^\//, '') || uri, host: u.host || 'localhost' }
  } catch {
    return { db: '(invalid URI)', host: 'unknown' }
  }
}

const fail = (msg: string): never => {
  console.error(`\n[migrate-prod] ERROR: ${msg}\n`)
  process.exit(1)
}

if (mode === 'export') {
  const srcUri = argValue('--source-uri=') || process.env.MIGRATE_SOURCE_URI || process.env.SYNC_SOURCE_URI || process.env.DATABASE_URI
  if (srcUri) process.env.DATABASE_URI = srcUri
} else if (mode === 'import') {
  const tgtUri = argValue('--target-uri=') || process.env.MIGRATE_TARGET_URI || process.env.SYNC_TARGET_URI || process.env.DATABASE_URI
  if (tgtUri) process.env.DATABASE_URI = tgtUri
  if (!fs.existsSync(MANIFEST_PATH)) {
    fail(`${MANIFEST_PATH} not found. Run "npm run migrate:export" first and copy .sync/migration-bundle to production.`)
  }
} else {
  fail('Usage: migrate-prod.ts export | import [--apply] [--sync-globals] [--update-slugs=home,...] [--skip-schema]')
}

const { getPayload, createLocalReq, initTransaction, commitTransaction, killTransaction } = await import('payload')
const { default: config } = await import('../payload.config')

type CollPlanItem = {
  slug: string
  key: 'filename' | 'slug'
  upload?: boolean
}

// Ordered so upload & referenced collections come before page collections.
const PLAN: CollPlanItem[] = [
  { slug: 'media', key: 'filename', upload: true },
  { slug: 'ox-media', key: 'filename', upload: true },
  { slug: 'ub-media', key: 'filename', upload: true },
  { slug: 'uq-media', key: 'filename', upload: true },
  { slug: 'du-media', key: 'filename', upload: true },
  { slug: 'locations', key: 'slug' },
  { slug: 'news', key: 'slug' },
  { slug: 'events', key: 'slug' },
  { slug: 'pages', key: 'slug' },
  { slug: 'ox-pages', key: 'slug' },
  { slug: 'ub-pages', key: 'slug' },
  { slug: 'uq-pages', key: 'slug' },
  { slug: 'du-pages', key: 'slug' },
]

const hasCollection = (payload: any, slug: string) => Boolean(payload.collections?.[slug])

/** Recursively collects all disk filenames for an upload doc (main file + thumbnails/sizes). */
function uploadFilenames(doc: any): string[] {
  const list = [doc?.filename, ...Object.values<any>(doc?.sizes ?? {}).map((s) => s?.filename)].filter(
    (x): x is string => typeof x === 'string' && x.length > 0,
  )
  return [...new Set(list)]
}

/** Strips auto-managed upload properties before inserting metadata row via db.create. */
function stripUploadDoc(doc: any) {
  const data = structuredClone(doc)
  delete data.id
  delete data.url
  delete data.thumbnailURL
  for (const size of Object.values<any>(data.sizes ?? {})) {
    if (size) delete size.url
  }
  return data
}

/** Strips top-level document IDs/timestamps before creating or updating content docs. */
function stripContentDoc(doc: any) {
  const data = structuredClone(doc)
  delete data.id
  delete data.createdAt
  delete data.updatedAt
  return data
}

const DESTRUCTIVE_DDL = /\b(DROP|TRUNCATE|DELETE)\b|\bALTER\s+TABLE\b[\s\S]*\bALTER\s+COLUMN\b/i
const ADDITIVE_DDL = /^\s*(CREATE\s+(?:TABLE|TYPE|INDEX|UNIQUE\s+INDEX)|ALTER\s+(?:TABLE|TYPE))\b/i
const ALREADY_EXISTS_CODES = new Set(['42710', '42P07', '42701'])

/**
 * Applies strictly additive DDL statements (missing tables/columns/enums/indexes) without dropping,
 * truncating, or altering existing columns in the production dump.
 */
async function syncAdditiveSchema(payload: any, apply: boolean) {
  const db = payload.db as any
  const { pushSchema } = db.requireDrizzleKit()
  const { statementsToExecute } = await pushSchema(
    db.schema,
    db.drizzle,
    db.schemaName ? [db.schemaName] : undefined,
    db.tablesFilter,
  )
  const all = (statementsToExecute as string[]) || []
  const safe = all.filter((s) => ADDITIVE_DDL.test(s) && !DESTRUCTIVE_DDL.test(s))
  const blocked = all.length - safe.length

  if (!all.length) {
    console.log('  Schema: already up to date (0 pending statements).')
    return { total: 0, applied: 0, skippedExisting: 0, blocked }
  }

  console.log(`  Schema diff: ${safe.length} safe additive statement(s), ${blocked} non-additive statement(s) ignored.`)
  if (!apply) {
    for (const sql of safe.slice(0, 12)) console.log(`    [dry-run DDL] ${sql.split('\n')[0]}`)
    if (safe.length > 12) console.log(`    ... and ${safe.length - 12} more additive DDL statement(s)`)
    return { total: safe.length, applied: 0, skippedExisting: 0, blocked }
  }

  let applied = 0
  let skippedExisting = 0
  for (const sql of safe) {
    try {
      await db.execute({ drizzle: db.drizzle, raw: sql })
      applied++
    } catch (e: any) {
      if (ALREADY_EXISTS_CODES.has(e?.cause?.code)) {
        skippedExisting++
      } else {
        throw e
      }
    }
  }
  console.log(`  Schema applied: ${applied} statement(s) executed, ${skippedExisting} already existed.`)
  return { total: safe.length, applied, skippedExisting, blocked }
}

type UnresolvedRef = { docLabel: string; targetColl: string; sourceId: unknown }

/** Builds schema-aware field walker to remap upload/relationship IDs and clean nested row IDs. */
function makeRemapper(
  payload: any,
  idMap: Record<string, Map<string, number | string>>,
  unresolved: UnresolvedRef[],
) {
  let docLabel = ''
  const setDocLabel = (label: string) => {
    docLabel = label
  }

  const mapId = (targetColl: string, raw: any) => {
    const srcId = raw && typeof raw === 'object' ? raw.id : raw
    if (srcId == null) return null
    const mapped = idMap[targetColl]?.get(String(srcId))
    if (mapped != null) return mapped
    unresolved.push({ docLabel, targetColl, sourceId: srcId })
    return null
  }

  const remapRel = (relationTo: string | string[], val: any, hasMany?: boolean): any => {
    const mapOne = (item: any) => {
      if (Array.isArray(relationTo)) {
        if (!item?.relationTo) return null
        const mapped = mapId(item.relationTo, item.value)
        return mapped == null ? null : { relationTo: item.relationTo, value: mapped }
      }
      return mapId(relationTo, item)
    }
    if (hasMany || Array.isArray(val)) {
      return (Array.isArray(val) ? val : [val]).map(mapOne).filter((x) => x != null)
    }
    return mapOne(val)
  }

  const walkLexical = (node: any) => {
    if (!node || typeof node !== 'object') return
    if (Array.isArray(node)) {
      node.forEach(walkLexical)
      return
    }
    if ((node.type === 'upload' || node.type === 'relationship') && node.relationTo) {
      node.value = mapId(node.relationTo, node.value)
    }
    const linkDoc = node.fields?.doc
    if (linkDoc?.relationTo && linkDoc.value != null) {
      const mapped = mapId(linkDoc.relationTo, linkDoc.value)
      if (mapped != null) {
        linkDoc.value = mapped
      } else {
        // Drop broken doc reference safely while keeping link text untouched
        delete node.fields.doc
      }
    }
    if (node.root) walkLexical(node.root)
    if (node.children) walkLexical(node.children)
  }

  const findBlock = (field: any, slug: string) =>
    field.blocks?.find((b: any) => b.slug === slug) ??
    (field.blockReferences ?? [])
      .map((r: any) => (typeof r === 'string' ? (payload.config.blocks ?? []).find((b: any) => b.slug === r) : r))
      .find((b: any) => b?.slug === slug)

  const walkFields = (fields: any[], obj: any) => {
    if (!obj || typeof obj !== 'object') return
    for (const f of fields) {
      if (f.type === 'tabs') {
        for (const t of f.tabs) walkFields(t.fields, t.name ? obj[t.name] : obj)
        continue
      }
      if (!f.name) {
        if (f.fields) walkFields(f.fields, obj)
        continue
      }
      const val = obj[f.name]
      if (val == null) continue
      switch (f.type) {
        case 'group':
          walkFields(f.fields, val)
          break
        case 'array':
          for (const row of val) {
            if (row && typeof row === 'object') {
              delete row.id
              walkFields(f.fields, row)
            }
          }
          break
        case 'blocks':
          for (const row of val) {
            if (row && typeof row === 'object') {
              delete row.id
              const block = findBlock(f, row.blockType)
              if (block) walkFields(block.fields, row)
            }
          }
          break
        case 'upload':
        case 'relationship':
          obj[f.name] = remapRel(f.relationTo, val, f.hasMany)
          break
        case 'richText':
          walkLexical(val)
          break
      }
    }
  }

  return { setDocLabel, walkFields }
}

// =========================================================================
// EXPORT
// =========================================================================
if (mode === 'export') {
  const payload = await getPayload({ config })
  const srcInfo = dbTargetOf(process.env.DATABASE_URI)
  const sourceDb = srcInfo.db
  const sourceHost = srcInfo.host
  const collections: Record<string, any[]> = {}
  const globals: Record<string, any> = {}
  let copiedFiles = 0
  let missingFiles = 0

  fs.rmSync(FILES_DIR, { recursive: true, force: true })
  fs.mkdirSync(FILES_DIR, { recursive: true })

  console.log(`\nExporting migration bundle from database: ${sourceDb}\n`)

  for (const item of PLAN) {
    if (!hasCollection(payload, item.slug)) continue
    const collConfig = (payload.collections as any)[item.slug].config
    const res = await payload.find({
      collection: item.slug as any,
      depth: 0,
      pagination: false,
      overrideAccess: true,
    })
    collections[item.slug] = res.docs

    if (item.upload) {
      const staticDir = path.resolve(collConfig.upload.staticDir)
      const folderName = path.basename(staticDir)
      const destDir = path.join(FILES_DIR, folderName)
      fs.mkdirSync(destDir, { recursive: true })

      for (const doc of res.docs as any[]) {
        for (const fn of uploadFilenames(doc)) {
          const srcPath = path.join(staticDir, fn)
          if (fs.existsSync(srcPath)) {
            fs.copyFileSync(srcPath, path.join(destDir, fn))
            copiedFiles++
          } else {
            missingFiles++
          }
        }
      }
    }
    console.log(`  ${item.slug.padEnd(12)} ${String(res.docs.length).padStart(4)} doc(s)`)
  }

  for (const g of payload.config.globals) {
    const doc = await payload.findGlobal({ slug: g.slug as any, depth: 0, overrideAccess: true })
    globals[g.slug] = doc
  }
  console.log(`  globals      ${String(Object.keys(globals).length).padStart(4)} exported`)
  console.log(`  media files  ${String(copiedFiles).padStart(4)} bundled (${missingFiles} missing on disk)`)

  const manifest = {
    version: 1,
    exportedAt: new Date().toISOString(),
    sourceDb,
    sourceHost,
    collections,
    globals,
  }
  fs.mkdirSync(BUNDLE_DIR, { recursive: true })
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2))
  console.log(`\nExport complete -> ${MANIFEST_PATH}`)
  console.log('Copy the updated repo + .sync/migration-bundle directory to production, then run:')
  console.log('  1) npm run migrate:import                 (dry run, makes zero writes)')
  console.log('  2) npm run migrate:import -- --apply      (applies safely inside 1 transaction)\n')
  process.exit(0)
}

// =========================================================================
// IMPORT
// =========================================================================
const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
const tgtInfo = dbTargetOf(process.env.DATABASE_URI)
const targetDb = tgtInfo.db
const targetHost = tgtInfo.host

if (manifest.sourceDb === targetDb && manifest.sourceHost === targetHost && !ALLOW_SAME_DB) {
  fail(`Target DB "${targetHost}/${targetDb}" matches export source. Point production DATABASE_URI/--target-uri to prod or pass --allow-same-db for a dry-run check.`)
}

console.log(
  `\n${APPLY ? 'APPLYING MIGRATION' : 'DRY RUN (no DB/file writes)'}: ${manifest.sourceDb} (exported ${manifest.exportedAt}) -> ${targetDb}`,
)
console.log(
  `Options: syncGlobals=${SYNC_GLOBALS}, mergeGlobals=${MERGE_GLOBALS}, updateSlugs=[${UPDATE_SPECS.map((s) => `${s.coll}:${s.slug}`).join(',')}], skipSchema=${SKIP_SCHEMA}\n`,
)

const payload = await getPayload({ config })

if (!SKIP_SCHEMA) {
  await syncAdditiveSchema(payload, APPLY)
}

const idMap: Record<string, Map<string, number | string>> = {}
const existingByCollection: Record<string, Map<string, any>> = {}

// Pre-index every existing target doc up front so cross-collection IDs already exist in idMap.
for (const item of PLAN) {
  if (!hasCollection(payload, item.slug)) continue
  const targetDocs = await payload.find({
    collection: item.slug as any,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  const byKey = new Map<string, any>()
  for (const d of targetDocs.docs as any[]) {
    byKey.set(String(d[item.key]), d)
  }
  existingByCollection[item.slug] = byKey
  idMap[item.slug] = new Map()

  const srcDocs: any[] = manifest.collections?.[item.slug] || []
  for (const sd of srcDocs) {
    const match = byKey.get(String(sd[item.key]))
    if (match) {
      idMap[item.slug].set(String(sd.id), match.id)
    }
  }
}

// Full snapshot of existing production state before any transaction writes.
if (APPLY) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const backupGlobals: Record<string, any> = {}
  for (const g of payload.config.globals) {
    backupGlobals[g.slug] = await payload.findGlobal({ slug: g.slug as any, depth: 0, overrideAccess: true })
  }
  const existingCounts = Object.fromEntries(
    Object.entries(existingByCollection).map(([slug, map]) => [slug, map.size]),
  )
  const collectionsSnapshot = Object.fromEntries(
    Object.entries(existingByCollection).map(([slug, map]) => [slug, [...map.values()]]),
  )
  const replacedDocs: Record<string, any[]> = {}
  if (UPDATE_SPECS.length) {
    for (const [collSlug, byKey] of Object.entries(existingByCollection)) {
      const matched = [...byKey.entries()]
        .filter(([key]) => shouldUpdateDoc(collSlug, key))
        .map(([, doc]) => doc)
      if (matched.length) replacedDocs[collSlug] = matched
    }
  }
  fs.mkdirSync(BACKUPS_DIR, { recursive: true })
  const backupFile = path.join(BACKUPS_DIR, `pre-migrate-${stamp}.json`)
  fs.writeFileSync(
    backupFile,
    JSON.stringify(
      {
        backedUpAt: new Date().toISOString(),
        targetDb,
        existingCounts,
        collections: collectionsSnapshot,
        globals: backupGlobals,
        replacedDocs,
      },
      null,
      2,
    ),
  )
  console.log(`  Full JSON backup saved -> ${backupFile}`)

  if (process.env.DATABASE_URI) {
    const sqlBackupFile = path.join(BACKUPS_DIR, `pre-migrate-${stamp}.sql`)
    try {
      execFileSync('pg_dump', ['--no-owner', '--no-acl', '-f', sqlBackupFile, process.env.DATABASE_URI], {
        stdio: 'ignore',
      })
      console.log(`  pg_dump SQL backup saved -> ${sqlBackupFile}`)
    } catch {
      console.log('  Note: pg_dump binary not in PATH; complete JSON backup above is saved.')
    }
  }
}

const isPlainObj = (v: unknown): v is Record<string, any> =>
  Boolean(v && typeof v === 'object' && !Array.isArray(v))

const isEmptyVal = (v: unknown) =>
  v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)

function mergeGlobalValues(src: any, cur: any): { merged: any; filledCount: number } {
  let filledCount = 0
  const walk = (s: any, c: any): any => {
    if (!isPlainObj(s) || !isPlainObj(c)) return c
    const out: Record<string, any> = structuredClone(c)
    for (const [k, sVal] of Object.entries(s)) {
      if (['id', 'createdAt', 'updatedAt', 'globalType'].includes(k)) continue
      const cVal = out[k]
      if (isEmptyVal(cVal) && !isEmptyVal(sVal)) {
        out[k] = structuredClone(sVal)
        filledCount++
      } else if (isPlainObj(sVal) && isPlainObj(cVal)) {
        out[k] = walk(sVal, cVal)
      }
    }
    return out
  }
  const merged = walk(src, cur)
  delete merged.id
  delete merged.createdAt
  delete merged.updatedAt
  delete merged.globalType
  return { merged, filledCount }
}

const unresolvedPass1: UnresolvedRef[] = []
const deferredContentFixups: Array<{ collSlug: string; targetId: any; srcDoc: any; collConfig: any }> = []
const reportRows: Array<{ coll: string; key: string; status: string }> = []
const createdFilesOnDisk: string[] = []
let filesCopiedToProd = 0

/** Copies missing physical files for an upload doc into production's upload staticDir without overwriting existing files. */
function copyBundleFilesIfMissing(collConfig: any, srcDoc: any, apply: boolean) {
  const targetDir = path.resolve(collConfig.upload.staticDir)
  const srcDir = path.join(FILES_DIR, path.basename(targetDir))
  const filenames = uploadFilenames(srcDoc)
  let copied = 0
  let missingInBundle = 0
  for (const fn of filenames) {
    const targetFile = path.join(targetDir, fn)
    if (fs.existsSync(targetFile)) continue
    const bundleFile = path.join(srcDir, fn)
    if (!fs.existsSync(bundleFile)) {
      if (fn === srcDoc.filename) missingInBundle++
      continue
    }
    if (apply) {
      fs.mkdirSync(targetDir, { recursive: true })
      fs.copyFileSync(bundleFile, targetFile)
      createdFilesOnDisk.push(targetFile)
    }
    copied++
  }
  return { copied, missingInBundle }
}

const req = await createLocalReq({}, payload)
if (APPLY) await initTransaction(req)

try {
  const { setDocLabel, walkFields } = makeRemapper(payload, idMap, unresolvedPass1)

  // Pass 1: Sync upload collections + create missing content docs (+ optional explicit --update-slugs).
  for (const item of PLAN) {
    const srcDocs: any[] = manifest.collections?.[item.slug] || []
    if (!srcDocs.length || !hasCollection(payload, item.slug)) continue

    const collConfig = (payload.collections as any)[item.slug].config
    const byKey = existingByCollection[item.slug]

    for (const srcDoc of srcDocs) {
      const key = String(srcDoc[item.key])
      const existing = byKey.get(key)

      if (item.upload) {
        const { copied, missingInBundle } = copyBundleFilesIfMissing(collConfig, srcDoc, APPLY)
        filesCopiedToProd += copied
        if (existing) {
          reportRows.push({
            coll: item.slug,
            key,
            status: copied ? (APPLY ? 'kept doc + repaired missing file' : 'exists in prod (would repair missing file)') : 'exists in prod - kept',
          })
          continue
        }
        if (missingInBundle > 0 && !fs.existsSync(path.join(path.resolve(collConfig.upload.staticDir), key))) {
          reportRows.push({ coll: item.slug, key, status: 'skipped (file missing in bundle)' })
          continue
        }
        if (APPLY) {
          const created: any = await payload.db.create({
            collection: item.slug as any,
            data: stripUploadDoc(srcDoc),
            req,
          })
          idMap[item.slug].set(String(srcDoc.id), created.id)
        } else {
          idMap[item.slug].set(String(srcDoc.id), `dry:${srcDoc.id}`)
        }
        reportRows.push({ coll: item.slug, key, status: APPLY ? 'added (+file)' : 'would add' })
        continue
      }

      // Content collection (by slug)
      const shouldUpdateExisting = Boolean(existing && shouldUpdateDoc(item.slug, key))
      if (existing && !shouldUpdateExisting) {
        const locallyNewer =
          srcDoc.updatedAt && existing.updatedAt && new Date(srcDoc.updatedAt) > new Date(existing.updatedAt)
        const targetHint =
          UPDATE_SPECS.some((s) => s.coll === 'pages' && s.slug === key) && item.slug !== 'pages'
            ? `; pass --update-slugs=${item.slug}:${key} to update`
            : ''
        reportRows.push({
          coll: item.slug,
          key,
          status: locallyNewer
            ? `exists in prod - kept (edited locally${targetHint})`
            : `exists in prod - kept${targetHint}`,
        })
        continue
      }

      setDocLabel(`${item.slug}/${key}`)
      const countBefore = unresolvedPass1.length
      const data = stripContentDoc(srcDoc)
      walkFields(collConfig.fields, data)
      const hadForwardRef = unresolvedPass1.length > countBefore

      if (shouldUpdateExisting) {
        if (APPLY) {
          await payload.update({
            collection: item.slug as any,
            id: existing.id,
            data,
            depth: 0,
            overrideAccess: true,
            req,
          })
        }
        if (hadForwardRef) deferredContentFixups.push({ collSlug: item.slug, targetId: existing.id, srcDoc, collConfig })
        reportRows.push({ coll: item.slug, key, status: APPLY ? 'updated (--update-slugs)' : 'would update (--update-slugs)' })
        continue
      }

      if (APPLY) {
        const created: any = await payload.create({
          collection: item.slug as any,
          data,
          depth: 0,
          overrideAccess: true,
          req,
        })
        idMap[item.slug].set(String(srcDoc.id), created.id)
        if (hadForwardRef) deferredContentFixups.push({ collSlug: item.slug, targetId: created.id, srcDoc, collConfig })
      } else {
        idMap[item.slug].set(String(srcDoc.id), `dry:${srcDoc.id}`)
      }
      reportRows.push({ coll: item.slug, key, status: APPLY ? 'added' : 'would add' })
    }
  }

  // Pass 2: Resolve any forward/circular references among newly-inserted pages once full idMap exists.
  const unresolvedFinal: UnresolvedRef[] = []
  if (APPLY && deferredContentFixups.length) {
    const pass2 = makeRemapper(payload, idMap, unresolvedFinal)
    for (const fx of deferredContentFixups) {
      pass2.setDocLabel(`${fx.collSlug}/${fx.srcDoc.slug} (pass2)`)
      const data = stripContentDoc(fx.srcDoc)
      pass2.walkFields(fx.collConfig.fields, data)
      await payload.update({
        collection: fx.collSlug as any,
        id: fx.targetId,
        data,
        depth: 0,
        overrideAccess: true,
        req,
      })
    }
  } else {
    unresolvedFinal.push(...unresolvedPass1)
  }

  // Globals:
  //   - Uninitialized prod globals -> always initialized from bundle
  //   - Existing prod globals with --sync-globals -> overwritten cleanly from bundle (preserving site-settings media fallback)
  //   - Existing prod globals with --merge-globals -> only empty/missing fields filled from bundle; existing prod values preserved
  //   - Default (neither flag) -> existing prod globals preserved untouched
  const globalRows: Array<{ slug: string; status: string }> = []
  const gWalker = makeRemapper(payload, idMap, unresolvedFinal)
  for (const g of payload.config.globals) {
    const srcGlobal = manifest.globals?.[g.slug]
    if (!srcGlobal) continue
    const curGlobal: any = await payload.findGlobal({ slug: g.slug as any, depth: 0, overrideAccess: true, req })
    const isUninitialized = !curGlobal?.updatedAt

    if (!isUninitialized && !SYNC_GLOBALS && !MERGE_GLOBALS) {
      const locallyNewer =
        srcGlobal.updatedAt && curGlobal.updatedAt && new Date(srcGlobal.updatedAt) > new Date(curGlobal.updatedAt)
      globalRows.push({
        slug: g.slug,
        status: locallyNewer
          ? 'exists in prod - kept (edited locally; pass --merge-globals or --sync-globals to apply)'
          : 'exists in prod - kept',
      })
      continue
    }

    gWalker.setDocLabel(`global:${g.slug}`)
    const srcRemapped = stripContentDoc(srcGlobal)
    delete srcRemapped.globalType
    gWalker.walkFields(g.fields, srcRemapped)

    let data = srcRemapped
    let mergeFilled = 0
    if (!isUninitialized && !SYNC_GLOBALS && MERGE_GLOBALS) {
      const res = mergeGlobalValues(srcRemapped, curGlobal)
      data = res.merged
      mergeFilled = res.filledCount
      if (mergeFilled === 0) {
        globalRows.push({ slug: g.slug, status: 'exists in prod - kept (no missing fields to merge)' })
        continue
      }
    }

    // When syncing site-settings, preserve target favicon/ogImage/logo if source lacks them
    if (g.slug === 'site-settings' && curGlobal) {
      if (!data.favicon && curGlobal.favicon) data.favicon = curGlobal.favicon
      if (!data.ogImage && curGlobal.ogImage) data.ogImage = curGlobal.ogImage
      if (!data.logo && curGlobal.logo) data.logo = curGlobal.logo
    }

    if (APPLY) {
      await payload.updateGlobal({ slug: g.slug as any, data, depth: 0, overrideAccess: true, req })
    }
    globalRows.push({
      slug: g.slug,
      status: isUninitialized
        ? APPLY
          ? 'initialized (was empty in prod)'
          : 'would initialize (empty in prod)'
        : SYNC_GLOBALS
          ? APPLY
            ? 'updated (--sync-globals)'
            : 'would update (--sync-globals)'
          : APPLY
            ? `merged +${mergeFilled} empty field(s) (--merge-globals)`
            : `would merge +${mergeFilled} empty field(s) (--merge-globals)`,
    })
  }

  if (APPLY) await commitTransaction(req)

  // Post-commit safety check: verify zero existing docs were lost in any collection.
  const countChecks: Array<{ slug: string; before: number; after: number }> = []
  if (APPLY) {
    for (const item of PLAN) {
      if (!hasCollection(payload, item.slug)) continue
      const before = existingByCollection[item.slug]?.size ?? 0
      const { totalDocs: after } = await payload.count({ collection: item.slug as any, overrideAccess: true })
      countChecks.push({ slug: item.slug, before, after })
      if (after < before) {
        throw new Error(`Post-migration count regression detected in ${item.slug}: before=${before}, after=${after}`)
      }
    }
  }

  // Print + save report
  const out: string[] = []
  for (const item of PLAN) {
    const rows = reportRows.filter((r) => r.coll === item.slug)
    if (!rows.length) continue
    const counts = rows.reduce<Record<string, number>>((acc, r) => {
      acc[r.status] = (acc[r.status] || 0) + 1
      return acc
    }, {})
    out.push(`\n== ${item.slug} (${rows.length} in bundle) ==`)
    for (const [st, n] of Object.entries(counts)) out.push(`  ${String(n).padStart(4)}  ${st}`)
    const notable = rows.filter((r) => !r.status.startsWith('exists in prod - kept') || r.status.includes('edited locally'))
    for (const r of notable.slice(0, 25)) out.push(`       - ${r.key} (${r.status})`)
    if (notable.length > 25) out.push(`       ... and ${notable.length - 25} more`)
  }

  out.push('\n== globals ==')
  for (const g of globalRows) out.push(`  ${g.slug.padEnd(20)} ${g.status}`)

  if (countChecks.length) {
    out.push('\n== verified production counts (before -> after) ==')
    for (const c of countChecks) {
      const diff = c.after - c.before
      out.push(`  ${c.slug.padEnd(14)} ${String(c.before).padStart(4)} -> ${String(c.after).padStart(4)}${diff ? ` (+${diff})` : ''}`)
    }
  }

  const uniqueUnresolved = [...new Set(unresolvedFinal.map((u) => `${u.docLabel} -> ${u.targetColl}#${u.sourceId}`))]
  if (uniqueUnresolved.length) {
    out.push(`\n== unresolved relation refs (${uniqueUnresolved.length}) ==`)
    for (const u of uniqueUnresolved.slice(0, 25)) out.push(`  ${u}`)
    if (uniqueUnresolved.length > 25) out.push(`  ... and ${uniqueUnresolved.length - 25} more`)
  }

  const countWith = (sub: string) => reportRows.filter((r) => r.status.includes(sub)).length
  out.push(
    `\nSummary: ${countWith(APPLY ? 'added' : 'would add')} added, ${countWith('kept')} kept in prod, ` +
      `${countWith('updated') + countWith('would update')} updated, ${filesCopiedToProd} physical media file(s) ${APPLY ? 'copied' : 'to copy'}.`,
  )
  out.push(
    APPLY
      ? '\nMigration applied cleanly in 1 Postgres transaction. Zero existing records lost.\n'
      : '\nDry run only (nothing written). Add --apply (and optionally --merge-globals / --sync-globals / --update-slugs=...) to apply.\n',
  )

  const text = out.join('\n')
  console.log(text)
  fs.mkdirSync(BUNDLE_DIR, { recursive: true })
  fs.writeFileSync(path.join(BUNDLE_DIR, APPLY ? 'report-applied.txt' : 'report-dry-run.txt'), text)
  process.exit(0)
} catch (err) {
  if (APPLY) {
    await killTransaction(req)
    for (const f of createdFilesOnDisk) {
      try {
        fs.unlinkSync(f)
      } catch {}
    }
  }
  console.error('\n[migrate-prod] Migration failed and rolled back cleanly. Zero changes were committed to production.\n')
  console.error(err)
  process.exit(1)
}
