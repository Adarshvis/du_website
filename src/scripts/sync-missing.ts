/**
 * Insert-only content sync between two databases.
 * Copies docs that exist in SOURCE (your local DB) but are MISSING in TARGET (the restored prod DB).
 * It NEVER updates or deletes anything that already exists in TARGET.
 *
 *   npm run sync:export            read SYNC_SOURCE_URI  -> .sync/source-export.json
 *   npm run sync:import            DRY RUN against SYNC_TARGET_URI: prints what would be added
 *   npm run sync:import -- --apply really insert (one transaction: all or nothing)
 *
 * Matching: pages / ox-pages / news / events / locations by `slug`, media / ox-media by `filename`.
 * IDs differ between databases, so every upload/relationship (fields, blocks, arrays, rich text)
 * is re-pointed to the TARGET id of the matching doc. New media files are copied to
 * .sync/handover/ so they can be given to whoever deploys to production.
 */
process.env.PAYLOAD_PUSH = 'false' // never let Payload change the schema of either DB from here
import fs from 'fs'
import path from 'path'

const mode = process.argv[2]
const APPLY = process.argv.includes('--apply')
const OUT_DIR = '.sync'
const EXPORT_FILE = path.join(OUT_DIR, 'source-export.json')
const HANDOVER_DIR = path.join(OUT_DIR, 'handover', 'public')

const SOURCE = process.env.SYNC_SOURCE_URI
const TARGET = process.env.SYNC_TARGET_URI
const dbName = (uri?: string) => (uri ? new URL(uri).pathname.slice(1) : '?')
const fail = (msg: string): never => {
  console.error('\n❌ ' + msg + '\n')
  process.exit(1)
}

if (mode === 'export') {
  if (!SOURCE) fail('Add SYNC_SOURCE_URI=postgresql://.../du_cms (your LOCAL db) to .env')
  process.env.DATABASE_URI = SOURCE
} else if (mode === 'import') {
  if (!TARGET) fail('Add SYNC_TARGET_URI=postgresql://.../du_cms_merged (the restored PROD copy) to .env')
  if (TARGET === SOURCE) fail('SYNC_TARGET_URI is the same as SYNC_SOURCE_URI - refusing to run.')
  if (!fs.existsSync(EXPORT_FILE)) fail(`${EXPORT_FILE} not found - run "npm run sync:export" first.`)
  process.env.DATABASE_URI = TARGET
} else {
  fail('Usage: sync-missing.ts export | import [--apply]')
}

const { getPayload, createLocalReq, initTransaction, commitTransaction, killTransaction } = await import('payload')
const { default: config } = await import('../payload.config')
const payload = await getPayload({ config })

// Order matters: things that are referenced come before the things that reference them.
const PLAN = [
  { slug: 'media', key: 'filename', upload: true },
  { slug: 'ox-media', key: 'filename', upload: true },
  { slug: 'locations', key: 'slug' },
  { slug: 'news', key: 'slug' },
  { slug: 'events', key: 'slug' },
  { slug: 'pages', key: 'slug' },
  { slug: 'ox-pages', key: 'slug' },
] as const

const hasCollection = (slug: string) => Boolean((payload.collections as any)[slug])

// ───────────────────────────── EXPORT ─────────────────────────────
if (mode === 'export') {
  const out: any = { exportedAt: new Date().toISOString(), db: dbName(SOURCE), collections: {}, globals: {} }
  console.log(`\nExporting from database: ${out.db}\n`)
  for (const c of PLAN) {
    if (!hasCollection(c.slug)) continue
    const r = await payload.find({ collection: c.slug as any, depth: 0, pagination: false, overrideAccess: true })
    out.collections[c.slug] = r.docs
    console.log(`  ${c.slug.padEnd(10)} ${r.docs.length} docs`)
  }
  for (const g of payload.config.globals) {
    const doc: any = await payload.findGlobal({ slug: g.slug as any, depth: 0, overrideAccess: true })
    out.globals[g.slug] = { updatedAt: doc?.updatedAt ?? null }
  }
  fs.mkdirSync(OUT_DIR, { recursive: true })
  fs.writeFileSync(EXPORT_FILE, JSON.stringify(out, null, 2))
  console.log(`\n✅ Saved ${EXPORT_FILE}\n   Next: npm run sync:import   (dry run, changes nothing)\n`)
  process.exit(0)
}

// ───────────────────────────── IMPORT ─────────────────────────────
const src = JSON.parse(fs.readFileSync(EXPORT_FILE, 'utf8'))
console.log(`\n${APPLY ? 'APPLYING' : 'DRY RUN (nothing is written)'}: ${src.db} (exported ${src.exportedAt}) -> ${dbName(TARGET)}\n`)

/** sourceId -> targetId, per collection */
const idMap: Record<string, Map<unknown, unknown>> = {}
let currentDoc = ''
const unresolved: string[] = []

const mapId = (coll: string, raw: any) => {
  const id = raw && typeof raw === 'object' ? raw.id : raw
  if (id == null) return null
  const hit = idMap[coll]?.get(id)
  if (hit != null) return hit
  unresolved.push(`${currentDoc} -> ${coll} #${id} (not found, left empty)`)
  return null
}

const remapRel = (relationTo: string | string[], v: any, hasMany?: boolean): any => {
  const one = (x: any) => {
    if (Array.isArray(relationTo)) {
      if (!x?.relationTo) return null
      const id = mapId(x.relationTo, x.value)
      return id == null ? null : { relationTo: x.relationTo, value: id }
    }
    return mapId(relationTo, x)
  }
  if (hasMany || Array.isArray(v)) return (Array.isArray(v) ? v : [v]).map(one).filter((x) => x != null)
  return one(v)
}

const walkLexical = (node: any) => {
  if (!node || typeof node !== 'object') return
  if (Array.isArray(node)) return node.forEach(walkLexical)
  if ((node.type === 'upload' || node.type === 'relationship') && node.relationTo) {
    node.value = mapId(node.relationTo, node.value)
  }
  const doc = node.fields?.doc
  if (doc?.relationTo && doc.value != null) doc.value = mapId(doc.relationTo, doc.value) // internal links
  if (node.root) walkLexical(node.root)
  if (node.children) walkLexical(node.children)
}

const findBlock = (field: any, slug: string) =>
  field.blocks?.find((b: any) => b.slug === slug) ??
  (field.blockReferences ?? [])
    .map((r: any) => (typeof r === 'string' ? (payload.config.blocks ?? []).find((b: any) => b.slug === r) : r))
    .find((b: any) => b?.slug === slug)

/** Re-point every relation in `obj` to target ids and drop nested row ids (target generates fresh ones). */
const walkFields = (fields: any[], obj: any) => {
  if (!obj || typeof obj !== 'object') return
  for (const f of fields) {
    if (f.type === 'tabs') {
      for (const t of f.tabs) walkFields(t.fields, t.name ? obj[t.name] : obj)
      continue
    }
    if (!f.name) {
      if (f.fields) walkFields(f.fields, obj) // row / collapsible / unnamed group
      continue
    }
    const v = obj[f.name]
    if (v == null) continue
    switch (f.type) {
      case 'group':
        walkFields(f.fields, v)
        break
      case 'array':
        for (const row of v) {
          delete row.id
          walkFields(f.fields, row)
        }
        break
      case 'blocks':
        for (const row of v) {
          delete row.id
          const b = findBlock(f, row.blockType)
          if (b) walkFields(b.fields, row)
        }
        break
      case 'upload':
      case 'relationship':
        obj[f.name] = remapRel(f.relationTo, v, f.hasMany)
        break
      case 'richText':
        walkLexical(v)
        break
    }
  }
}

const stripUploadDoc = (d: any) => {
  const data = structuredClone(d)
  delete data.id
  delete data.url
  delete data.thumbnailURL
  for (const s of Object.values<any>(data.sizes ?? {})) if (s) delete s.url
  return data
}

const req = await createLocalReq({}, payload)
if (APPLY) await initTransaction(req)

const rows: { coll: string; key: string; status: string }[] = []
const handover: string[] = []

try {
  for (const c of PLAN) {
    const docs: any[] = src.collections[c.slug]
    if (!docs) continue
    if (!hasCollection(c.slug)) {
      console.warn(`⚠ ${c.slug}: collection not in current config - skipped`)
      continue
    }
    const coll = (payload.collections as any)[c.slug].config
    const tgt = await payload.find({ collection: c.slug as any, depth: 0, pagination: false, overrideAccess: true, req })
    const byKey = new Map(tgt.docs.map((d: any) => [d[c.key], d]))
    idMap[c.slug] = new Map()

    for (const d of docs) {
      const key = d[c.key]
      const existing: any = byKey.get(key)
      if (existing) {
        idMap[c.slug].set(d.id, existing.id)
        const newer = d.updatedAt && existing.updatedAt && new Date(d.updatedAt) > new Date(existing.updatedAt)
        rows.push({ coll: c.slug, key, status: newer ? '⚠ exists in both, edited locally later - NOT copied, review by hand' : 'exists in prod - kept as is' })
        continue
      }

      currentDoc = `${c.slug}/${key}`
      if ('upload' in c && c.upload) {
        const dir = path.resolve(coll.upload.staticDir)
        const files = [d.filename, ...Object.values<any>(d.sizes ?? {}).map((s) => s?.filename)].filter(Boolean)
        if (!fs.existsSync(path.join(dir, d.filename))) {
          rows.push({ coll: c.slug, key, status: '❌ file missing in ' + dir + ' - skipped' })
          continue
        }
        if (APPLY) {
          const created: any = await payload.db.create({ collection: c.slug as any, data: stripUploadDoc(d), req })
          idMap[c.slug].set(d.id, created.id)
          const dest = path.join(HANDOVER_DIR, path.basename(dir))
          fs.mkdirSync(dest, { recursive: true })
          for (const f of files) {
            if (fs.existsSync(path.join(dir, f))) fs.copyFileSync(path.join(dir, f), path.join(dest, f))
            handover.push(`${path.basename(dir)}/${f}`)
          }
        } else idMap[c.slug].set(d.id, `new:${d.id}`)
        rows.push({ coll: c.slug, key, status: APPLY ? '✅ added' : '➕ would add' })
        continue
      }

      const data = structuredClone(d)
      delete data.id
      delete data.createdAt
      delete data.updatedAt
      walkFields(coll.fields, data)
      if (APPLY) {
        const created: any = await payload.create({ collection: c.slug as any, data, depth: 0, overrideAccess: true, req })
        idMap[c.slug].set(d.id, created.id)
      } else idMap[c.slug].set(d.id, `new:${d.id}`)
      rows.push({ coll: c.slug, key, status: APPLY ? '✅ added' : '➕ would add' })
    }
  }
  if (APPLY) await commitTransaction(req)
} catch (err) {
  if (APPLY) await killTransaction(req)
  console.error(`\n❌ Failed while processing ${currentDoc}. NOTHING was written (transaction rolled back).\n`)
  console.error(err)
  process.exit(1)
}

// ───────────────────────────── REPORT ─────────────────────────────
const lines: string[] = []
for (const c of PLAN) {
  const r = rows.filter((x) => x.coll === c.slug)
  if (!r.length) continue
  lines.push(`\n== ${c.slug} ==`)
  for (const x of r.sort((a, b) => a.status.localeCompare(b.status))) lines.push(`  ${x.status.padEnd(14)}  ${x.key}`)
}
lines.push('\n== globals (header, footer, settings ...) - never copied, compare by hand in /admin ==')
for (const g of payload.config.globals) {
  const t: any = await payload.findGlobal({ slug: g.slug as any, depth: 0, overrideAccess: true })
  const s = src.globals?.[g.slug]?.updatedAt
  const flag =
    s && !t?.updatedAt
      ? '⚠ never saved in prod, set locally - fill in by hand'
      : s && new Date(s) > new Date(t.updatedAt)
        ? '⚠ edited locally later'
        : 'ok'
  lines.push(`  ${g.slug.padEnd(20)} ${flag}`)
}
if (unresolved.length) {
  lines.push('\n== references that could not be matched (field left empty) ==')
  for (const u of [...new Set(unresolved)]) lines.push('  ' + u)
}
if (handover.length) lines.push(`\n== ${handover.length} media files copied to ${HANDOVER_DIR} - give these to the prod admin ==`)

const count = (s: string) => rows.filter((x) => x.status.includes(s)).length
lines.push(
  `\nSummary: ${count(APPLY ? 'added' : 'would add')} ${APPLY ? 'added' : 'to add'}, ${count('kept as is')} already in prod, ${count('review by hand')} need manual review, ${count('file missing')} skipped (missing file).`,
)
lines.push(APPLY ? '\n✅ Done.\n' : '\nDry run only. If this looks right: npm run sync:import -- --apply\n')

const text = lines.join('\n')
console.log(text)
fs.mkdirSync(OUT_DIR, { recursive: true })
fs.writeFileSync(path.join(OUT_DIR, APPLY ? 'report-applied.txt' : 'report-dry-run.txt'), text)
process.exit(0)
