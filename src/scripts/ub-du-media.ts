/**
 * Shared helper for the Template 3 (ub) DU seed scripts: put a DU photograph / logo into the
 * `ub-media` library once (idempotent by filename). If the database row exists but its file was
 * removed from public/media-ub, the file is uploaded again so the image never renders broken.
 */
import path from 'path'
import fs from 'fs'
import type { Payload } from 'payload'

const ROOT = process.cwd()
const SOURCES = [
  path.join(ROOT, 'docs/du-redesign/mockup/img/photos'),
  path.join(ROOT, 'docs/du-redesign/mockup/img'),
  path.join(ROOT, 'public/media'),
]
const STATIC_DIR = path.join(ROOT, 'public/media-ub')

export function makeUbMedia(payload: Payload) {
  return async function ubMedia(filename: string, alt: string): Promise<number | string | undefined> {
    const src = SOURCES.map((d) => path.join(d, filename)).find((f) => fs.existsSync(f))
    if (!src) {
      console.log(`  (missing source image: ${filename})`)
      return undefined
    }
    const found = await payload.find({ collection: 'ub-media' as any, where: { filename: { equals: filename } }, limit: 1, depth: 0 })
    const doc: any = found.docs[0]
    if (!doc) return (await payload.create({ collection: 'ub-media' as any, data: { alt } as any, filePath: src })).id
    if (!fs.existsSync(path.join(STATIC_DIR, filename))) {
      await payload.update({ collection: 'ub-media' as any, id: doc.id, data: { alt } as any, filePath: src, overwriteExistingFiles: true } as any)
      console.log(`  re-uploaded missing file ${filename}`)
    }
    return doc.id
  }
}
