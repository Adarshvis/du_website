import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { translateLayout } from '@/lib/bridge'
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'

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

async function ensureTargetMedia(
  payload: any,
  rawMedia: any,
  targetColl: 'ox-media' | 'media'
): Promise<number | null> {
  if (!rawMedia) return null

  const rawId = typeof rawMedia === 'object' ? rawMedia.id : rawMedia
  if (!rawId) return null

  const db = payload.db as any
  const sourceTable = targetColl === 'ox-media' ? 'media' : 'ox_media'
  const targetTable = targetColl === 'ox-media' ? 'ox_media' : 'media'
  const sourceDir = targetColl === 'ox-media' ? path.join('public', 'media') : path.join('public', 'media-ox')
  const targetDir = targetColl === 'ox-media' ? path.join('public', 'media-ox') : path.join('public', 'media')

  try {
    // 1. Check if rawId already exists directly in targetTable
    const directTarget = await db.drizzle.execute(
      `SELECT id FROM ${targetTable} WHERE id = ${Number(rawId)}`
    )
    if (directTarget.rows.length > 0) {
      if (typeof rawMedia === 'object' && rawMedia.filename) {
        const checkFn = await db.drizzle.execute(
          `SELECT id FROM ${targetTable} WHERE id = ${Number(rawId)} AND filename = '${String(rawMedia.filename).replace(/'/g, "''")}'`
        )
        if (checkFn.rows.length > 0) {
          return Number(rawId)
        }
      } else {
        return Number(rawId)
      }
    }

    // 2. Fetch the source media record
    let sourceRecord: any = null
    if (typeof rawMedia === 'object' && rawMedia.filename) {
      sourceRecord = rawMedia
    } else {
      const srcQuery = await db.drizzle.execute(
        `SELECT * FROM ${sourceTable} WHERE id = ${Number(rawId)}`
      )
      if (srcQuery.rows.length > 0) {
        sourceRecord = srcQuery.rows[0]
      }
    }

    if (!sourceRecord || !sourceRecord.filename) {
      return null
    }

    const filename = String(sourceRecord.filename)

    // 3. Check if targetTable already has a doc with this exact filename
    const existingByFn = await db.drizzle.execute(
      `SELECT id FROM ${targetTable} WHERE filename = '${filename.replace(/'/g, "''")}'`
    )
    if (existingByFn.rows.length > 0) {
      return Number(existingByFn.rows[0].id)
    }

    // 4. Copy file on disk if available
    const srcPath = path.join(sourceDir, filename)
    const dstPath = path.join(targetDir, filename)
    if (fs.existsSync(srcPath) && !fs.existsSync(dstPath)) {
      try {
        fs.copyFileSync(srcPath, dstPath)
      } catch (e) {
        console.warn('Could not copy media file on disk:', e)
      }
    }

    // 5. Create new entry in targetTable
    const targetUrlPrefix = targetColl === 'ox-media' ? '/api/ox-media/file/' : '/api/media/file/'
    const sourceUrlPrefix = targetColl === 'ox-media' ? '/api/media/file/' : '/api/ox-media/file/'
    const url = sourceRecord.url
      ? String(sourceRecord.url).replace(sourceUrlPrefix, targetUrlPrefix)
      : `${targetUrlPrefix}${encodeURIComponent(filename)}`

    const alt = sourceRecord.alt ? `'${String(sourceRecord.alt).replace(/'/g, "''")}'` : 'NULL'
    const caption = sourceRecord.caption ? `'${String(sourceRecord.caption).replace(/'/g, "''")}'` : 'NULL'
    const mimeType = sourceRecord.mimeType || sourceRecord.mime_type
    const mimeStr = mimeType ? `'${String(mimeType).replace(/'/g, "''")}'` : 'NULL'
    const filesize = sourceRecord.filesize ? Number(sourceRecord.filesize) : 'NULL'
    const width = sourceRecord.width ? Number(sourceRecord.width) : 'NULL'
    const height = sourceRecord.height ? Number(sourceRecord.height) : 'NULL'

    const insertRes = await db.drizzle.execute(`
      INSERT INTO ${targetTable} (
        alt, caption, url, filename, mime_type, filesize, width, height, created_at, updated_at
      ) VALUES (
        ${alt}, ${caption}, '${url.replace(/'/g, "''")}', '${filename.replace(/'/g, "''")}', ${mimeStr}, ${filesize}, ${width}, ${height}, NOW(), NOW()
      ) RETURNING id
    `)

    if (insertRes.rows.length > 0) {
      return Number(insertRes.rows[0].id)
    }

    return null
  } catch (err) {
    console.warn(`Failed to sync media item ${rawId} into ${targetColl}:`, err)
    return null
  }
}

async function sanitizeBlockMedia(node: any, payload: any, targetColl: 'ox-media' | 'media'): Promise<any> {
  if (!node || typeof node !== 'object') return node

  if (Array.isArray(node)) {
    const list = []
    for (const item of node) {
      list.push(await sanitizeBlockMedia(item, payload, targetColl))
    }
    return list
  }

  // Handle Lexical root structure
  if (node.root && Array.isArray(node.root.children)) {
    const sanitizeLexical = async (nodes: any[]): Promise<any[]> => {
      const out = []
      for (const n of nodes) {
        if (!n || typeof n !== 'object') continue
        if (targetColl === 'ox-media' && n.type === 'heading') {
          const tag = n.tag === 'h1' ? 'h2' : (n.tag === 'h5' || n.tag === 'h6') ? 'h4' : (n.tag || 'h2')
          out.push({
            ...n,
            tag,
            children: Array.isArray(n.children) ? await sanitizeLexical(n.children) : [],
          })
          continue
        }
        if (n.type === 'upload') {
          const val = await ensureTargetMedia(payload, n.value, targetColl)
          out.push({
            ...n,
            relationTo: targetColl,
            value: val,
            children: Array.isArray(n.children) ? await sanitizeLexical(n.children) : [],
          })
          continue
        }
        if (Array.isArray(n.children)) {
          out.push({
            ...n,
            children: await sanitizeLexical(n.children),
          })
          continue
        }
        out.push(n)
      }
      return out
    }

    return {
      ...node,
      root: {
        ...node.root,
        children: await sanitizeLexical(node.root.children),
      },
    }
  }

  const out: Record<string, any> = {}
  for (const [key, value] of Object.entries(node)) {
    if (key === 'id' && typeof value === 'string') {
      out[key] = crypto.randomBytes(12).toString('hex')
    } else if (MEDIA_FIELD_NAMES.has(key)) {
      if (value !== null && value !== undefined) {
        out[key] = await ensureTargetMedia(payload, value, targetColl)
      } else {
        out[key] = null
      }
    } else if (typeof value === 'object' && value !== null) {
      out[key] = await sanitizeBlockMedia(value, payload, targetColl)
    } else {
      out[key] = value
    }
  }

  return out
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const slug = searchParams.get('slug')
  const from = (searchParams.get('from') || 'pages') as 'pages' | 'ox-pages'
  const to = (searchParams.get('to') || 'ox-pages') as 'pages' | 'ox-pages'

  if (!slug) {
    return NextResponse.json({ error: 'Missing slug parameter' }, { status: 400 })
  }

  try {
    const payload = await getPayload({ config })

    // 1. Check if a page with this slug already exists in target collection
    const existing = await payload.find({
      collection: to,
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
    })

    if (existing.docs.length > 0) {
      const existingId = existing.docs[0].id
      return NextResponse.redirect(new URL(`/admin/collections/${to}/${existingId}`, req.url))
    }

    // 2. Fetch the source page from the source collection
    const source = await payload.find({
      collection: from,
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 2,
    })

    if (source.docs.length === 0) {
      return NextResponse.json({ error: `Page with slug "${slug}" not found in ${from}` }, { status: 404 })
    }

    const sourceDoc = source.docs[0] as any

    // 3. Convert layout blocks using the content bridge
    const fromTemplate = from === 'pages' ? 'usf' : 'ox'
    const toTemplate = to === 'ox-pages' ? 'ox' : 'usf'
    const rawTranslatedBlocks = translateLayout(sourceDoc.layout, fromTemplate, toTemplate)

    // 4. Sanitize all media relationships to point to valid target media collection records
    const targetMediaColl = to === 'ox-pages' ? 'ox-media' : 'media'
    const sanitizedBlocks = await sanitizeBlockMedia(rawTranslatedBlocks, payload, targetMediaColl)

    // 5. Create the new document in the target collection
    const newDoc = await payload.create({
      collection: to,
      data: {
        title: sourceDoc.title || 'Untitled',
        slug: sourceDoc.slug,
        metaDescription: sourceDoc.metaDescription || '',
        layout: sanitizedBlocks,
      } as any,
    })

    // 6. Redirect directly to the editor for the new page
    return NextResponse.redirect(new URL(`/admin/collections/${to}/${newDoc.id}`, req.url))
  } catch (error: any) {
    console.error('Error customizing page in template:', error)
    return NextResponse.json({ error: error?.message || 'Failed to customize page' }, { status: 500 })
  }
}
