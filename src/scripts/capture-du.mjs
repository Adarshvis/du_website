// Captures a frozen, offline-viewable snapshot of selected du.ac.in pages into proto-du/.
// This is reference material for the UI analysis and redesign; it is not imported into the CMS.
//
// Usage: node src/scripts/capture-du.mjs [outDir=proto-du]
//
// Output:
//   proto-du/raw/<name>.html        the HTML exactly as served (for analysis)
//   proto-du/pages/<name>.html      the same page, with <base> removed and same-site assets
//                                   rewritten to the local mirror (open directly in a browser)
//   proto-du/assets/<host>/<path>   same-site CSS/JS/images/fonts, original folder structure kept
//                                   so relative url(...) references inside the CSS keep working
//   proto-du/manifest.json          capture date, per-page stats, failed downloads
//
// Third-party scripts/styles (Google Fonts, unpkg, Font Awesome kit, X/Twitter, GTM) stay remote.
// Links between captured pages point to the local copies; every other link points to the live site.
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
import * as cheerio from 'cheerio'

const OUT = path.resolve(process.argv[2] || 'proto-du')
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'
const CONCURRENCY = 4
const MAX_ASSET_BYTES = 15 * 1024 * 1024

const PAGES = [
  { name: 'home', group: 'Home', url: 'https://www.du.ac.in/' },
  { name: 'about-du', group: 'About DU', url: 'https://www.du.ac.in/index.php?page=About-DU' },
  { name: 'about-du-overview', group: 'About DU', url: 'https://www.du.ac.in/index.php?page=about-du-2' },
  { name: 'news', group: 'News & Events', url: 'https://www.du.ac.in/index.php?page=news' },
  { name: 'news-article', group: 'News & Events', url: 'https://www.du.ac.in/index.php?mact=News,cntnt01,detail,0&cntnt01articleid=17805&cntnt01returnid=219' },
  { name: 'events', group: 'News & Events', url: 'https://www.du.ac.in/index.php?page=events' },
  // This one page eagerly loads ~480 news thumbnails (~100 MB, no lazy loading), so its <img>s
  // stay pointed at the live site instead of being mirrored into the repo.
  { name: 'notice-board', group: 'News & Events', url: 'https://www.du.ac.in/index.php?page=notice-board-view-all', remoteImages: true },
  { name: 'courses-syllabi', group: 'Academics', url: 'https://www.du.ac.in/index.php?page=syllabi' },
  { name: 'colleges', group: 'Academics', url: 'https://www.du.ac.in/index.php?page=colleges-2' },
  { name: 'faculties', group: 'Academics', url: 'https://www.du.ac.in/index.php?page=faculties' },
  { name: 'departments', group: 'Academics', url: 'https://www.du.ac.in/index.php?page=departments-2' },
  { name: 'study-at-du', group: 'Admissions', url: 'https://www.du.ac.in/index.php?page=study-at-du' },
  { name: 'admission-portal', group: 'Admissions', url: 'https://admission.uod.ac.in/' },
]

/** Hosts whose files are mirrored locally. du.ac.in and www.du.ac.in share one folder. */
const MIRROR_HOSTS = new Map([
  ['www.du.ac.in', 'www.du.ac.in'],
  ['du.ac.in', 'www.du.ac.in'],
  ['admission.uod.ac.in', 'admission.uod.ac.in'],
])
const ASSET_EXT = /\.(css|js|png|jpe?g|gif|svg|webp|ico|bmp|woff2?|ttf|otf|eot|mp4|webm)$/i

const normalizeKey = (u) => {
  const x = new URL(u)
  x.protocol = 'https:'
  x.hash = ''
  if (x.hostname === 'du.ac.in') x.hostname = 'www.du.ac.in'
  return x.href.replace(/&amp;/g, '&')
}
const PAGE_BY_URL = new Map(PAGES.map((p) => [normalizeKey(p.url), p]))

/**
 * Windows-safe path segment. Long names are shortened (prefix + hash + extension): DU has upload
 * filenames over 200 characters, which pushes full paths past Windows' 260-character MAX_PATH so
 * Chrome cannot open them and git checkouts on Windows fail.
 */
const safeSegment = (s) => {
  let out = s.replace(/[<>:"|?*\x00-\x1f]/g, '_').replace(/[. ]+$/, '_') || '_'
  if (out.length > 80) {
    const ext = out.match(/\.[a-z0-9]{1,5}$/i)?.[0] || ''
    const hash = createHash('sha1').update(out).digest('hex').slice(0, 8)
    out = `${out.slice(0, 60).trim()}-${hash}${ext}`
  }
  return out
}

/** Local path (relative to OUT/assets) for a mirrored asset URL, or null if it is not mirrored. */
function assetLocalPath(u) {
  let x
  try {
    x = new URL(u)
  } catch {
    return null
  }
  if (!/^https?:$/.test(x.protocol)) return null
  const folder = MIRROR_HOSTS.get(x.hostname)
  if (!folder) return null
  let p
  try {
    p = decodeURIComponent(x.pathname)
  } catch {
    p = x.pathname
  }
  const segs = p.split('/').filter((s) => s && s !== '.' && s !== '..').map(safeSegment)
  if (!segs.length) return null
  return [folder, ...segs].join('/')
}

const toPosixRel = (fromDir, toFile) => path.relative(fromDir, toFile).split(path.sep).join('/')
// encodeURI (not encodeURIComponent) so commas/parentheses stay literal: Chrome does not decode
// %2C in file:// URLs, which broke images whose filenames contain commas.
const encodeRel = (rel) =>
  rel
    .split('/')
    .map((s) => (s === '..' ? s : encodeURI(s).replace(/#/g, '%23').replace(/\?/g, '%3F')))
    .join('/')

async function fetchBuf(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA }, redirect: 'follow' })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const len = Number(res.headers.get('content-length'))
  if (len > MAX_ASSET_BYTES) throw new Error(`too large (${(len / 1048576).toFixed(1)} MB)`)
  const buf = Buffer.from(await res.arrayBuffer())
  if (buf.length > MAX_ASSET_BYTES) throw new Error(`too large (${(buf.length / 1048576).toFixed(1)} MB)`)
  return { buf, type: res.headers.get('content-type') || '' }
}

// ---------------------------------------------------------------- asset queue
const assets = new Map() // localPath -> { url, status, bytes, error }
const queue = []
let active = 0
let idleResolve = null

function enqueueAsset(absUrl) {
  const local = assetLocalPath(absUrl)
  if (!local) return null
  if (!assets.has(local)) {
    assets.set(local, { url: absUrl, status: 'pending' })
    queue.push(local)
    pump()
  }
  return local
}

function pump() {
  while (active < CONCURRENCY && queue.length) {
    const local = queue.shift()
    active++
    downloadAsset(local).finally(() => {
      active--
      pump()
      if (!active && !queue.length && idleResolve) idleResolve()
    })
  }
}
const drained = () => (active || queue.length ? new Promise((r) => (idleResolve = r)) : Promise.resolve())

async function downloadAsset(local) {
  const rec = assets.get(local)
  try {
    let { buf } = await fetchBuf(rec.url)
    const file = path.join(OUT, 'assets', ...local.split('/'))
    await mkdir(path.dirname(file), { recursive: true })
    if (/\.css$/i.test(local)) buf = Buffer.from(rewriteCss(buf.toString('utf8'), rec.url, path.dirname(file)))
    await writeFile(file, buf)
    rec.status = 'ok'
    rec.bytes = buf.length
  } catch (e) {
    rec.status = 'failed'
    rec.error = String(e.message || e)
  }
}

/** Queues same-site url(...)/@import targets and rewrites absolute same-site ones to relative paths. */
function rewriteCss(css, baseUrl, fromDir) {
  const fix = (raw) => {
    const ref = raw.trim().replace(/^['"]|['"]$/g, '')
    if (!ref || /^(data:|#)/i.test(ref)) return null
    let abs
    try {
      abs = new URL(ref, baseUrl).href
    } catch {
      return null
    }
    const local = enqueueAsset(abs)
    if (!local) return null
    return encodeRel(toPosixRel(fromDir, path.join(OUT, 'assets', ...local.split('/'))))
  }
  return css
    .replace(/url\(\s*([^)]+?)\s*\)/gi, (m, ref) => {
      const r = fix(ref)
      return r ? `url("${r}")` : m
    })
    .replace(/@import\s+(['"])([^'"]+)\1/gi, (m, q, ref) => {
      const r = fix(ref)
      return r ? `@import "${r}"` : m
    })
}

// ---------------------------------------------------------------- pages
function rewritePage(html, pageUrl, { remoteImages = false } = {}) {
  const $ = cheerio.load(html, { decodeEntities: false })
  const base = $('base[href]').attr('href') || pageUrl
  $('base').remove()
  const pagesDir = path.join(OUT, 'pages')
  const resolve = (ref) => {
    try {
      return new URL(ref.trim(), base).href
    } catch {
      return null
    }
  }
  const localRef = (abs) => {
    const local = enqueueAsset(abs)
    return local ? encodeRel(toPosixRel(pagesDir, path.join(OUT, 'assets', ...local.split('/')))) : null
  }
  const stats = { links: 0, internalLinks: 0, images: 0, scripts: 0, stylesheets: 0 }

  // Stylesheets, icons, scripts, media
  $('link[href]').each((_, el) => {
    const rel = ($(el).attr('rel') || '').toLowerCase()
    const abs = resolve($(el).attr('href'))
    if (!abs) return
    if (rel.includes('stylesheet')) stats.stylesheets++
    const isAsset = rel.includes('stylesheet') || rel.includes('icon') || ASSET_EXT.test(new URL(abs).pathname)
    const r = isAsset ? localRef(abs) : null
    $(el).attr('href', r || abs)
  })
  $('script[src]').each((_, el) => {
    stats.scripts++
    const abs = resolve($(el).attr('src'))
    if (abs) $(el).attr('src', localRef(abs) || abs)
  })
  // Inline scripts that build image paths relative to the (removed) <base>, e.g. the home
  // slider's backgroundImg = ['uploads/du/images/slider-popup/info.png', ...]
  $('script:not([src])').each((_, el) => {
    stats.scripts++
    const js = $(el).text()
    const fixed = js.replace(
      /(['"])((?:https?:\/\/(?:www\.)?du\.ac\.in\/)?uploads\/[^'"\n]+?\.(?:png|jpe?g|gif|svg|webp))\1/gi,
      (m, q, ref) => {
        const abs = resolve(ref)
        const r = abs && localRef(abs)
        return r ? `${q}${r}${q}` : m
      },
    )
    if (fixed !== js) $(el).text(fixed)
  })
  for (const attr of ['src', 'data-src', 'poster']) {
    $(`img[${attr}], source[${attr}], video[${attr}], audio[${attr}], input[${attr}], embed[${attr}]`).each((_, el) => {
      if (attr === 'src' && el.tagName === 'img') stats.images++
      const v = $(el).attr(attr)
      const abs = v && !/^data:/i.test(v) ? resolve(v) : null
      if (!abs) return
      const isAsset = ASSET_EXT.test(new URL(abs).pathname) || el.tagName === 'img'
      const keepRemote = remoteImages && el.tagName === 'img'
      $(el).attr(attr, (isAsset && !keepRemote && localRef(abs)) || abs)
    })
  }
  $('img[srcset], source[srcset]').each((_, el) => {
    const parts = $(el)
      .attr('srcset')
      .split(',')
      .map((c) => {
        const [u, d] = c.trim().split(/\s+/, 2)
        const abs = u ? resolve(u) : null
        return [(abs && localRef(abs)) || abs || u, d].filter(Boolean).join(' ')
      })
    $(el).attr('srcset', parts.join(', '))
  })
  // Inline styles and <style> blocks
  const cssUrls = (css) =>
    css.replace(/url\(\s*([^)]+?)\s*\)/gi, (m, ref) => {
      const r0 = ref.replace(/^['"]|['"]$/g, '').replace(/&quot;/g, '')
      if (/^data:/i.test(r0)) return m
      const abs = resolve(r0)
      const r = abs && localRef(abs)
      return r ? `url('${r}')` : abs ? `url('${abs}')` : m
    })
  $('[style]').each((_, el) => $(el).attr('style', cssUrls($(el).attr('style'))))
  $('style').each((_, el) => $(el).text(cssUrls($(el).text())))

  // Anchors: captured pages -> local copy; everything else -> absolute live URL
  $('a[href], area[href]').each((_, el) => {
    const v = ($(el).attr('href') || '').trim()
    stats.links++
    if (!v || v.startsWith('#') || /^(javascript|mailto|tel):/i.test(v)) return
    const abs = resolve(v)
    if (!abs) return
    let target
    try {
      target = PAGE_BY_URL.get(normalizeKey(abs))
    } catch {}
    if (target) {
      stats.internalLinks++
      $(el).attr('href', `${target.name}.html`)
    } else {
      $(el).attr('href', abs)
    }
  })
  // Iframes keep working from the live site
  $('iframe[src]').each((_, el) => {
    const abs = resolve($(el).attr('src'))
    if (abs) $(el).attr('src', abs)
  })

  $('head').prepend(
    `\n<!-- proto-du snapshot of ${pageUrl} captured ${new Date().toISOString()} by src/scripts/capture-du.mjs. Reference only. -->\n`,
  )
  return { html: $.html(), stats, title: $('title').first().text().trim() }
}

async function main() {
  await mkdir(path.join(OUT, 'raw'), { recursive: true })
  await mkdir(path.join(OUT, 'pages'), { recursive: true })
  const capturedAt = new Date().toISOString()
  const pageResults = []

  for (const p of PAGES) {
    process.stdout.write(`page  ${p.name.padEnd(20)} `)
    try {
      const { buf } = await fetchBuf(p.url)
      const raw = buf.toString('utf8')
      await writeFile(path.join(OUT, 'raw', `${p.name}.html`), raw)
      const { html, stats, title } = rewritePage(raw, p.url, p)
      await writeFile(path.join(OUT, 'pages', `${p.name}.html`), html)
      pageResults.push({ ...p, title, bytes: buf.length, ...stats })
      console.log(`${(buf.length / 1024).toFixed(0).padStart(5)} KB  ${title}`)
    } catch (e) {
      pageResults.push({ ...p, error: String(e.message || e) })
      console.log(`FAILED ${e.message || e}`)
    }
  }

  // CSS files enqueue their own url() targets while downloading, so wait until fully drained.
  let last = -1
  while (last !== assets.size) {
    last = assets.size
    await drained()
  }

  const list = [...assets.entries()].map(([local, r]) => ({ local, ...r }))
  const ok = list.filter((a) => a.status === 'ok')
  const failed = list.filter((a) => a.status !== 'ok')
  const totalBytes = ok.reduce((s, a) => s + (a.bytes || 0), 0)
  const byExt = {}
  for (const a of ok) {
    const ext = (a.local.match(/\.([a-z0-9]+)$/i)?.[1] || 'other').toLowerCase()
    byExt[ext] = (byExt[ext] || 0) + 1
  }

  const manifest = {
    source: 'https://www.du.ac.in (and admission.uod.ac.in)',
    capturedAt,
    purpose: 'Frozen reference snapshot for UI analysis and redesign. Not imported into the CMS.',
    pages: pageResults,
    assets: { downloaded: ok.length, failed: failed.length, totalBytes, byExtension: byExt },
    failedAssets: failed.map(({ url, error }) => ({ url, error })),
  }
  await writeFile(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2))
  console.log(`\nassets: ${ok.length} downloaded (${(totalBytes / 1048576).toFixed(1)} MB), ${failed.length} failed`)
  console.log(`by type: ${Object.entries(byExt).map(([k, v]) => `${k}:${v}`).join(' ')}`)
  if (failed.length) for (const f of failed.slice(0, 15)) console.log(`  failed ${f.url}  (${f.error})`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
