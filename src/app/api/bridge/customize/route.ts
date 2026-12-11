/**
 * "+ Customize in <template>" (src/components/admin/SharedPages.tsx).
 *
 * Turns a page that a template only shows through the content bridge (src/lib/bridge) into a native,
 * individually editable page of that template:
 *   1. the source page's layout is translated into the target template's blocks (translateLayout);
 *   2. every upload it uses is re-homed into the target template's media library (file + size
 *      variants copied between public dirs, media doc created or reused);
 *   3. a page with the same slug is created in the target collection (every top-level field both
 *      collections have is carried over), and the editor is opened on it.
 *
 * Works between any two of pages (Template 1), ox-pages (Template 2), ub-pages (Template 3) and
 * uq-pages (Template 4, the central hub). Database access goes through the Payload local API only.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from 'next/server'
import { getPayload, type CollectionSlug, type Payload } from 'payload'
import config from '@/payload.config'
import { translateLayout, type TemplateKey } from '@/lib/bridge'
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'

type PageColl = 'pages' | 'ox-pages' | 'ub-pages' | 'uq-pages' | 'du-pages'
type MediaColl = 'media' | 'ox-media' | 'ub-media' | 'uq-media' | 'du-media'

/** Allow-list: page collection → its template and media library. */
const PAGE_COLLS: Record<PageColl, { template: TemplateKey; media: MediaColl }> = {
  pages: { template: 'usf', media: 'media' },
  'ox-pages': { template: 'ox', media: 'ox-media' },
  'ub-pages': { template: 'ub', media: 'ub-media' },
  'uq-pages': { template: 'unique', media: 'uq-media' },
  'du-pages': { template: 'du', media: 'du-media' },
}
const MEDIA_COLLS: MediaColl[] = ['media', 'ox-media', 'ub-media', 'uq-media', 'du-media']

const isPageColl = (v: unknown): v is PageColl => typeof v === 'string' && Object.prototype.hasOwnProperty.call(PAGE_COLLS, v)
const isMediaColl = (v: unknown): v is MediaColl => typeof v === 'string' && (MEDIA_COLLS as string[]).includes(v)

/**
 * Every upload field name used by the page blocks of all four templates
 * (src/blocks/*.ts, src/blocks/ox/*, src/blocks/ub/*, src/blocks/unique/*), plus a few names older
 * layouts used. Any populated upload document is also recognised by shape (see looksLikeMedia), so a
 * name missing here does not lose the image.
 */
const MEDIA_FIELD_NAMES = new Set([
  'image',
  'mobileImage',
  'videoFile',
  'video',
  'poster',
  'file',
  'slideImage',
  'large',
  'thumbnail',
  'iconImage',
  'coverImage',
  'backgroundImage',
  'bylineImage',
  'authorImage',
  'profileImage',
])

/**
 * Rich-text limits of each target's editor:
 *  - Template 2 / 4 (oxEditor / uqEditor): headings h2–h4 only, inline blocks oxLead/oxBreakout resp. uqLead/uqBreakout;
 *  - Template 1 / 3 (default lexicalEditor): every heading level, no inline blocks.
 */
const RICH_RULES: Record<MediaColl, { headings: string[] | null; blocks: string[] }> = {
  media: { headings: null, blocks: [] },
  'ub-media': { headings: null, blocks: [] },
  'ox-media': { headings: ['h2', 'h3', 'h4'], blocks: ['oxLead', 'oxBreakout'] },
  'uq-media': { headings: ['h2', 'h3', 'h4'], blocks: ['uqLead', 'uqBreakout'] },
  'du-media': { headings: null, blocks: [] },
}

const clampHeading = (tag: unknown, allowed: string[]) => {
  const t = typeof tag === 'string' ? tag : 'h2'
  if (allowed.includes(t)) return t
  const n = Number(t.replace(/^h/, ''))
  if (!Number.isFinite(n) || n <= 2) return allowed[0]
  return allowed[allowed.length - 1]
}

const staticDirOf = (payload: Payload, coll: MediaColl): string => {
  const upload = (payload.collections as any)[coll]?.config?.upload
  return path.resolve(String((upload && upload.staticDir) || coll))
}

/** Media library a populated upload doc belongs to, read from its Payload file URL (/api/<slug>/file/…). */
const collFromUrl = (doc: any): MediaColl | null => {
  for (const u of [doc?.url, doc?.thumbnailURL]) {
    if (typeof u !== 'string') continue
    const m = u.match(/\/api\/([a-z0-9-]+)\/file\//i)
    if (m && isMediaColl(m[1])) return m[1]
  }
  return null
}

const looksLikeMedia = (v: any) =>
  Boolean(v && typeof v === 'object' && !Array.isArray(v) && v.id != null && typeof v.filename === 'string' && ('mimeType' in v || 'filesize' in v || 'url' in v))

const looksLikeDoc = (v: any) =>
  Boolean(v && typeof v === 'object' && !Array.isArray(v) && (typeof v.id === 'number' || typeof v.id === 'string') && 'createdAt' in v && 'updatedAt' in v)

const fileSize = (p: string): number | null => {
  try {
    return fs.statSync(p).size
  } catch {
    return null
  }
}

type Ctx = {
  payload: Payload
  /** media library of the source template: where an unpopulated id is looked up first */
  sourceMedia: MediaColl
  targetMedia: MediaColl
  /** per-request cache: `${collection}:${id}` → target media id */
  done: Map<string, number | null>
}

/** Finds the source media document for a raw upload value (populated doc or bare id). */
async function findSourceMedia(ctx: Ctx, raw: any): Promise<{ coll: MediaColl; doc: any } | null> {
  const { payload } = ctx
  const id = typeof raw === 'object' && raw ? raw.id : raw
  if (id == null || id === '') return null

  if (typeof raw === 'object' && raw.filename) {
    const fromUrl = collFromUrl(raw)
    if (fromUrl) return { coll: fromUrl, doc: raw }
    // no URL: find the library that has this id with this filename
    for (const coll of [ctx.sourceMedia, ...MEDIA_COLLS.filter((c) => c !== ctx.sourceMedia)]) {
      const res = await payload.find({ collection: coll, where: { and: [{ id: { equals: id } }, { filename: { equals: raw.filename } }] }, limit: 1, depth: 0, pagination: false } as any)
      if (res.docs.length) return { coll, doc: { ...res.docs[0], ...raw } }
    }
    return { coll: ctx.sourceMedia, doc: raw }
  }

  // bare id: the source template's own library first, then the target's, then the rest
  const order = [ctx.sourceMedia, ctx.targetMedia, ...MEDIA_COLLS.filter((c) => c !== ctx.sourceMedia && c !== ctx.targetMedia)]
  for (const coll of order) {
    const doc = await payload.findByID({ collection: coll, id, depth: 0, disableErrors: true } as any).catch(() => null)
    if (doc) return { coll, doc }
  }
  return null
}

/**
 * Returns the id of a document in the target media library holding the same file as `raw`
 * (populated upload doc or id, from any of the four libraries). Copies the file and its size
 * variants into the target library's folder when needed; an existing target doc with the same
 * file is reused.
 */
async function ensureTargetMedia(ctx: Ctx, raw: any): Promise<number | string | null> {
  if (raw == null || raw === '') return null
  // a plain string that is not an id (e.g. an external URL) is not an upload reference
  if (typeof raw === 'string' && !/^\d+$/.test(raw)) return null

  const { payload, targetMedia } = ctx
  try {
    const found = await findSourceMedia(ctx, raw)
    if (!found) return null
    const { coll: sourceColl, doc: src } = found
    if (sourceColl === targetMedia) return src.id

    const key = `${sourceColl}:${src.id}`
    if (ctx.done.has(key)) return ctx.done.get(key) as number | null

    const result = await copyIntoTarget(ctx, sourceColl, src)
    ctx.done.set(key, result)
    return result
  } catch (err) {
    payload.logger.warn({ err, msg: `Customize: could not re-home media ${JSON.stringify(typeof raw === 'object' ? raw?.id : raw)} into ${targetMedia}` })
    return null
  }
}

async function copyIntoTarget(ctx: Ctx, sourceColl: MediaColl, src: any): Promise<number | null> {
  const { payload, targetMedia } = ctx
  const filename = typeof src.filename === 'string' ? src.filename : ''
  if (!filename) return null

  const srcDir = staticDirOf(payload, sourceColl)
  const dstDir = staticDirOf(payload, targetMedia)
  const srcSize = fileSize(path.join(srcDir, filename)) ?? (typeof src.filesize === 'number' ? src.filesize : null)

  const findByName = async (name: string) =>
    (await payload.find({ collection: targetMedia, where: { filename: { equals: name } }, limit: 1, depth: 0, pagination: false } as any)).docs[0] as any

  // Pick a filename in the target library: reuse an existing doc that holds the same file, otherwise
  // the source name, or name-1.ext, name-2.ext … when that name is taken by a different file.
  const ext = path.extname(filename)
  const base = filename.slice(0, filename.length - ext.length)
  let name = filename
  for (let n = 1; n < 1000; n++) {
    const existing = await findByName(name)
    if (existing) {
      const existingSize = typeof existing.filesize === 'number' ? existing.filesize : fileSize(path.join(dstDir, name))
      if (srcSize == null || existingSize == null || existingSize === srcSize) return existing.id
    } else {
      const onDisk = fileSize(path.join(dstDir, name))
      if (onDisk == null || srcSize == null || onDisk === srcSize) break
    }
    name = `${base}-${n}${ext}`
  }
  const newBase = name.slice(0, name.length - ext.length)
  const rename = (fn: string) => (newBase !== base && fn.startsWith(base) ? newBase + fn.slice(base.length) : fn)

  const copy = (from: string, to: string) => {
    const a = path.join(srcDir, from)
    const b = path.join(dstDir, to)
    if (fs.existsSync(b)) return
    if (!fs.existsSync(a)) {
      payload.logger.warn(`Customize: media file not found on disk: ${a}`)
      return
    }
    try {
      fs.mkdirSync(dstDir, { recursive: true })
      fs.copyFileSync(a, b)
    } catch (err) {
      payload.logger.warn({ err, msg: `Customize: could not copy ${a} → ${b}` })
    }
  }

  copy(filename, name)

  const urlOf = (fn: string) => `/api/${targetMedia}/file/${encodeURIComponent(fn)}`
  const sizes: Record<string, any> = {}
  if (src.sizes && typeof src.sizes === 'object') {
    for (const [sizeName, size] of Object.entries<any>(src.sizes)) {
      if (!size || typeof size !== 'object') continue
      const sizeFile = typeof size.filename === 'string' && size.filename ? size.filename : null
      const target = sizeFile ? rename(sizeFile) : null
      if (sizeFile && target) copy(sizeFile, target)
      sizes[sizeName] = {
        url: target ? urlOf(target) : null,
        width: size.width ?? null,
        height: size.height ?? null,
        mimeType: size.mimeType ?? null,
        filesize: size.filesize ?? null,
        filename: target,
      }
    }
  }

  const now = new Date().toISOString()
  const data: Record<string, unknown> = {
    alt: src.alt ?? null,
    caption: src.caption ?? null,
    filename: name,
    mimeType: src.mimeType ?? src.mime_type ?? null,
    filesize: src.filesize ?? srcSize ?? null,
    width: src.width ?? null,
    height: src.height ?? null,
    focalX: src.focalX ?? src.focal_x ?? null,
    focalY: src.focalY ?? src.focal_y ?? null,
    url: urlOf(name),
    thumbnailURL: sizes.thumbnail?.url ?? null,
    createdAt: now,
    updatedAt: now,
  }
  if (Object.keys(sizes).length) data.sizes = sizes

  // Adapter-level create: the file is already in place, so no upload re-processing / size limits
  // (a video over today's upload limit must still be carried over), and no hand-built SQL.
  const created: any = await payload.db.create({ collection: targetMedia as CollectionSlug, data })
  return created?.id ?? null
}

/** Rich-text (Lexical) clean-up for the target editor: media re-homed, headings / inline blocks the editor allows. */
async function sanitizeLexical(nodes: any[], ctx: Ctx): Promise<any[]> {
  const rules = RICH_RULES[ctx.targetMedia]
  const out: any[] = []
  for (const n of nodes) {
    if (!n || typeof n !== 'object') continue
    const children = Array.isArray(n.children) ? await sanitizeLexical(n.children, ctx) : undefined
    const withKids = (x: any) => (children ? { ...x, children } : x)

    if (n.type === 'upload') {
      const value = await ensureTargetMedia(ctx, n.value)
      if (value == null) continue // the file could not be found anywhere: drop the empty image node
      out.push(withKids({ ...n, ...(typeof n.id === 'string' ? { id: crypto.randomBytes(12).toString('hex') } : {}), relationTo: ctx.targetMedia, value, fields: await sanitizeNode(n.fields ?? {}, ctx) }))
      continue
    }
    if (n.type === 'heading' && rules.headings) {
      out.push(withKids({ ...n, tag: clampHeading(n.tag, rules.headings) }))
      continue
    }
    if (n.type === 'block') {
      const bt = n.fields?.blockType
      if (typeof bt === 'string' && rules.blocks.includes(bt)) {
        out.push(withKids({ ...n, fields: await sanitizeNode(n.fields, ctx) }))
      } else if (typeof n.fields?.text === 'string' && n.fields.text.trim()) {
        // an inline block this editor does not have: keep its text as a paragraph
        out.push({ type: 'paragraph', format: '', indent: 0, version: 1, direction: 'ltr', textFormat: 0, textStyle: '', children: [{ type: 'text', text: n.fields.text.trim(), format: 0, style: '', mode: 'normal', detail: 0, version: 1 }] })
      }
      continue
    }
    if (n.type === 'link' || n.type === 'autolink') {
      // internal links: store the linked doc's id, not the populated document
      const doc = n.fields?.doc
      if (doc && typeof doc === 'object' && looksLikeDoc(doc.value)) {
        out.push(withKids({ ...n, fields: { ...n.fields, doc: { ...doc, value: doc.value.id } } }))
        continue
      }
    }
    out.push(withKids(n))
  }
  return out
}

/**
 * Walks translated block data: fresh row/block ids, every upload re-homed into the target media
 * library, rich text adapted to the target editor, populated relationship docs reduced to their id.
 */
async function sanitizeNode(node: any, ctx: Ctx): Promise<any> {
  if (!node || typeof node !== 'object') return node

  if (Array.isArray(node)) {
    const list = []
    for (const item of node) list.push(await sanitizeNode(item, ctx))
    return list
  }

  if (node.root && Array.isArray(node.root.children)) {
    return { ...node, root: { ...node.root, children: await sanitizeLexical(node.root.children, ctx) } }
  }

  const out: Record<string, any> = {}
  for (const [key, value] of Object.entries(node)) {
    if (key === 'id') {
      if (typeof value === 'string' && value) out[key] = crypto.randomBytes(12).toString('hex')
    } else if (looksLikeMedia(value) || (MEDIA_FIELD_NAMES.has(key) && (typeof value === 'number' || (typeof value === 'string' && /^\d+$/.test(value)) || looksLikeMedia(value)))) {
      out[key] = await ensureTargetMedia(ctx, value)
    } else if (looksLikeDoc(value)) {
      // populated relationship (e.g. a news article): store the id
      out[key] = (value as any).id
    } else if (typeof value === 'object' && value !== null) {
      out[key] = await sanitizeNode(value, ctx)
    } else {
      out[key] = value
    }
  }
  return out
}

/** Top-level fields (other than the layout) that both collections have, with the same type. */
function sharedTopLevelFields(payload: Payload, from: PageColl, to: PageColl): string[] {
  const fieldsOf = (c: PageColl) => {
    const cfg = (payload.collections as any)[c]?.config
    const list: any[] = cfg?.flattenedFields || cfg?.fields || []
    return new Map(list.filter((f) => f && typeof f.name === 'string').map((f) => [f.name as string, f.type as string]))
  }
  const a = fieldsOf(from)
  const b = fieldsOf(to)
  const skip = new Set(['id', 'layout', 'createdAt', 'updatedAt', '_status'])
  return [...a.entries()].filter(([name, type]) => !skip.has(name) && b.get(name) === type).map(([name]) => name)
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const slug = searchParams.get('slug')
  const from = searchParams.get('from') || 'pages'
  const to = searchParams.get('to') || 'ox-pages'

  if (!slug) {
    return NextResponse.json({ error: 'Missing slug parameter' }, { status: 400 })
  }
  if (!isPageColl(from) || !isPageColl(to)) {
    return NextResponse.json({ error: `"from" and "to" must be one of: ${Object.keys(PAGE_COLLS).join(', ')}` }, { status: 400 })
  }
  if (from === to) {
    return NextResponse.json({ error: '"from" and "to" must be different collections' }, { status: 400 })
  }

  try {
    const payload = await getPayload({ config })

    // Creating pages / media is an admin action: require a signed-in admin user.
    const { user } = await payload.auth({ headers: req.headers })
    if (!user) {
      return NextResponse.json({ error: 'You must be logged in to the admin panel' }, { status: 401 })
    }

    // 1. Already customized: open the existing page.
    const existing = await payload.find({ collection: to, where: { slug: { equals: slug } }, limit: 1, depth: 0 })
    if (existing.docs.length > 0) {
      return NextResponse.redirect(new URL(`/du-admin/collections/${to}/${existing.docs[0].id}`, req.url))
    }

    // 2. The source page.
    const source = await payload.find({ collection: from, where: { slug: { equals: slug } }, limit: 1, depth: 2 })
    if (source.docs.length === 0) {
      return NextResponse.json({ error: `Page with slug "${slug}" not found in ${from}` }, { status: 404 })
    }
    const sourceDoc = source.docs[0] as any

    // 3. Translate the layout into the target template's blocks (same translation the site renders).
    const translated = translateLayout(sourceDoc.layout, PAGE_COLLS[from].template, PAGE_COLLS[to].template)

    // 4. Re-home every upload into the target media library; adapt rich text to the target editor.
    const ctx: Ctx = { payload, sourceMedia: PAGE_COLLS[from].media, targetMedia: PAGE_COLLS[to].media, done: new Map() }
    const layout = await sanitizeNode(translated, ctx)

    // 5. Every other field both collections share (title, slug, metaDescription, breadcrumbs, hideFeedback …).
    const data: Record<string, unknown> = {}
    for (const name of sharedTopLevelFields(payload, from, to)) {
      if (sourceDoc[name] !== undefined) data[name] = await sanitizeNode(sourceDoc[name], ctx)
    }
    data.title = sourceDoc.title || 'Untitled'
    data.slug = sourceDoc.slug
    data.metaDescription = sourceDoc.metaDescription || ''
    data.layout = layout

    const newDoc = await payload.create({ collection: to, data: data as any })

    // 6. Open the new page in its editor.
    return NextResponse.redirect(new URL(`/du-admin/collections/${to}/${newDoc.id}`, req.url))
  } catch (error: any) {
    console.error('Error customizing page in template:', error)
    return NextResponse.json({ error: error?.message || 'Failed to customize page' }, { status: 500 })
  }
}
