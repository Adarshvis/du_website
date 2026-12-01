/**
 * Template 4 ("Unique"): drop uploads whose file is not on disk before rendering.
 *
 * A media document can exist in the database while its file is missing from public/media* (uploads
 * are not in git, so a database copied from another machine has records without files). Rendered
 * as-is, those become broken-image icons and empty aspect-ratio frames. `withoutMissingMedia()`
 * walks any data (page layouts, rich text, news / events docs, header / footer globals) and replaces
 * every upload document whose file is missing with `null`, so each component falls back exactly as
 * it does when no image was chosen. Missing generated sizes are removed from `sizes` (srcset).
 *
 * Server only (uses fs). Results are cached for a short time per file.
 */
import fs from 'fs'
import path from 'path'

const DIRS: Record<string, string> = {
  media: 'public/media',
  'ox-media': 'public/media-ox',
  'ub-media': 'public/media-ub',
  'uq-media': 'public/media-unique',
  'du-media': 'public/media-du',
}
const URL_RE = /\/api\/(media|ox-media|ub-media|uq-media|du-media)\/file\//
const TTL = 30_000
const seen = new Map<string, { ok: boolean; at: number }>()

function exists(file: string): boolean {
  const hit = seen.get(file)
  if (hit && Date.now() - hit.at < TTL) return hit.ok
  const ok = fs.existsSync(file)
  seen.set(file, { ok, at: Date.now() })
  return ok
}

/** Directory of the upload collection a document's url points to, or null when it is not an upload. */
function dirOf(doc: any): string | null {
  if (!doc || typeof doc !== 'object' || typeof doc.filename !== 'string' || typeof doc.url !== 'string') return null
  const m = doc.url.match(URL_RE)
  return m ? path.join(process.cwd(), DIRS[m[1]]) : null
}

function prune(v: any, seenObjs: WeakMap<object, any>): any {
  if (Array.isArray(v)) return v.map((x) => prune(x, seenObjs))
  if (!v || typeof v !== 'object') return v
  if (seenObjs.has(v)) return seenObjs.get(v)
  const dir = dirOf(v)
  if (dir) {
    if (!exists(path.join(dir, v.filename))) return null
    if (v.sizes && typeof v.sizes === 'object') {
      const sizes: Record<string, any> = {}
      for (const [k, sz] of Object.entries<any>(v.sizes)) {
        if (sz?.filename && !exists(path.join(dir, sz.filename))) continue
        sizes[k] = sz
      }
      return { ...v, sizes }
    }
    return v
  }
  const out: Record<string, any> = {}
  seenObjs.set(v, out)
  for (const [k, x] of Object.entries(v)) out[k] = prune(x, seenObjs)
  // a Lexical upload node whose document is gone renders nothing
  if (out.type === 'upload' && 'value' in v && v.value && typeof v.value === 'object' && out.value === null) return { type: 'paragraph', children: [], version: 1 }
  return out
}

export function withoutMissingMedia<T>(data: T): T {
  return prune(data, new WeakMap()) as T
}
