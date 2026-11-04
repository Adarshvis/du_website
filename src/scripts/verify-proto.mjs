// Compares visible text + images of proto #content vs the rendered CMS page.
// Usage: node src/scripts/verify-proto.mjs [baseUrl] [--only=substr] [-v]
import * as cheerio from 'cheerio'
import fs from 'fs'
import path from 'path'
const base = process.argv.find((a) => a.startsWith('http')) || (process.env.PORT ? `http://localhost:${process.env.PORT}` : process.env.NEXT_PUBLIC_SERVER_URL)
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7)
const verbose = process.argv.includes('-v')
const PROTO = 'proto'
const IGN = 'script,style,svg,noscript,.hidden,.u-hidden,.sr-only,.a2a_kit,.skipLink,.skip-link,iframe,select,option,template,video,.dialog__overlay,.dialog__container,.u-rotator_navigation,.snippetRotator_nav,.audience-gateway--no-js'
const words = (t) => t.toLowerCase().replace(/[ ​]/g, ' ').replace(/[^\p{L}\p{N}$%#&.']+/gu, ' ').replace(/[.']+(?=\s|$)/g, '').split(/\s+/).filter(Boolean)
function visible($, root) {
  const c = root.clone()
  c.find(IGN).remove()
  c.find('[aria-hidden=true]').remove()
  c.find('*').each((_, e) => { $(e).prepend(' ').append(' ') })
  return c.text()
}
function imgs($, root) {
  const out = new Set()
  root.find('img').each((_, e) => out.add($(e).attr('src')))
  root.find('[style*="url("]').each((_, e) => { for (const m of ($(e).attr('style') || '').matchAll(/url\(['"]?([^'")]+)/g)) out.add(m[1]) })
  return [...out].filter(Boolean)
}
const stem = (u) => decodeURIComponent(u.split('?')[0].split('/').pop()).replace(/\.[a-z0-9]+$/i, '').replace(/-\d+x\d+$/, '').replace(/[^a-z0-9]/gi, '-').toLowerCase()
function walk(d) {
  return fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(d, e.name)
    if (e.isDirectory()) return d === PROTO && ['components', 'layouts', 'assets'].includes(e.name) ? [] : walk(p)
    return p.endsWith('.html') ? [p] : []
  })
}
function route(rel) {
  rel = rel.split(String.fromCharCode(92)).join('/').replace(/^proto\//, '')
  if (rel === 'index.html') return '/'
  if (rel.startsWith('news/2026/')) return '/news/' + path.basename(rel, '.html')
  if (rel === 'news/listing.html') return '/news'
  return '/' + rel.replace(/\/index\.html$/, '').replace(/\.html$/, '')
}
const rows = []
const allImgs = new Set()
for (const f of walk(PROTO).sort()) {
  const rel = f.split(String.fromCharCode(92)).join('/').replace(/^proto\//, '')
  if (only && !rel.includes(only)) continue
  if (rel === 'news/index.html') continue
  const url = base + route(rel)
  let res, html
  try { res = await fetch(url); html = await res.text() } catch (e) { rows.push({ rel, status: 'ERR ' + e.message }); continue }
  const P = cheerio.load(fs.readFileSync(f, 'utf8'))
  const R = cheerio.load(html)
  const pc = P('#content').first(), rc = R('#content').first()
  const pw = words(visible(P, pc)), rw = words(visible(R, rc))
  const rc_ = new Map(); for (const w of rw) rc_.set(w, (rc_.get(w) || 0) + 1)
  let hit = 0; const miss = new Map()
  for (const w of pw) { if ((rc_.get(w) || 0) > 0) { hit++; rc_.set(w, rc_.get(w) - 1) } else miss.set(w, (miss.get(w) || 0) + 1) }
  const cov = pw.length ? (100 * hit) / pw.length : 100
  const pi = imgs(P, pc), ri = new Set(imgs(R, rc).map(stem))
  const lostImgs = pi.filter((u) => !/^https?:/.test(u) && !ri.has(stem(u)))
  const bad = []
  for (const u of imgs(R, rc)) { allImgs.add(u) }
  rows.push({ rel, status: res.status, cov, pw: pw.length, miss: [...miss.keys()].slice(0, 25).join(' '), lostImgs, nImg: pi.length })
}
// every rendered image url must return 200
const badImg = []
for (const u of allImgs) {
  if (/^https?:/.test(u)) continue
  const r = await fetch(new URL(u, base)); if (r.status !== 200) badImg.push(u + ' ' + r.status)
}
let low = 0
for (const r of rows) {
  const flag = r.status !== 200 || r.cov < 95 || r.lostImgs?.length
  if (flag || verbose) console.log(`${r.cov?.toFixed(1).padStart(5)}%  ${String(r.status)}  words=${r.pw}  imgs=${r.nImg}  ${r.rel}${r.lostImgs?.length ? '  LOST IMG: ' + r.lostImgs.join(', ') : ''}${r.cov < 95 ? '\n        missing: ' + r.miss : ''}`)
  if (flag) low++
}
const avg = rows.filter((r) => r.cov != null).reduce((a, r) => a + r.cov, 0) / rows.length
console.log(`\n${rows.length} pages checked, avg coverage ${avg.toFixed(1)}%, ${low} flagged; ${allImgs.size} rendered image urls, ${badImg.length} not 200`)
if (badImg.length) console.log(badImg.slice(0, 20).join('\n'))
