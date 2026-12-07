/**
 * Template 5 (du): copies the real content of www.du.ac.in into `du-pages` for the About DU,
 * Administration, Tenders and Courses & Syllabi menus (plus their sidebar pages).
 *
 *  - prose pages  → duHeading + duRich (Lexical), photos uploaded to `du-media`
 *  - tenders      → duTable (Tender · Department / College · Posted on · Year), facet filters
 *  - syllabi      → duTable of documents (Document · Category · Subject · Year)
 *  - people cards → duTable with a photo column (e.g. Deans); source <table>s → duTable
 *
 * Slugs follow du-links.ts (`duHref`), so the existing header / footer links resolve to these pages.
 * Idempotent: pages upserted by slug, media deduped by filename. HTML is cached in the OS temp dir.
 *
 * Usage: pnpm seed:du-content [-- --only=vice-chancellor] [-- --refresh]
 */
process.env.PAYLOAD_PUSH = 'false'
import fs from 'fs'
import os from 'os'
import path from 'path'
import * as cheerio from 'cheerio'
import { JSDOM } from 'jsdom'
import { getPayload } from 'payload'
import { convertHTMLToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { linkNode, list, paragraph, rich, textNode } from '../lib/bridge/rich'
import { duHref } from './du-links'

const { default: config } = await import('../payload.config')
const payload = await getPayload({ config })
const editorConfig = await editorConfigFactory.default({ config: payload.config })

const BASE = 'https://www.du.ac.in/index.php'
const CACHE = path.join(os.tmpdir(), 'du-scrape')
fs.mkdirSync(path.join(CACHE, 'img'), { recursive: true })
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7)
const sectionsArg = process.argv.find((a) => a.startsWith('--section='))?.slice(10).split(',')
const inScope = (section: string) => !sectionsArg || sectionsArg.includes(section)
const refresh = process.argv.includes('--refresh')
const log = (...a: unknown[]) => console.log(...a)
const clean = (s?: string | null) => (s || '').replace(/[\s ]+/g, ' ').trim()
type Cell = string | { text?: string; url?: string; img?: string }

/* ------------------------------------------------------------------ what to copy */
type Kind = 'rich' | 'tenders' | 'docs' | 'news'
type Src = { page: string; section: string; kind: Kind; title?: string }
/** `landing` sections get a generated overview page (links to every page in the section). */
const SECTIONS: Record<string, { label: string; url: string; landing?: string; related?: false; menu?: string }> = {
  about: { label: 'About DU', url: '/about-du' },
  admin: { label: 'Administration', url: '/administration' },
  tenders: { label: 'Tenders', url: '/tenders-and-quotations' },
  courses: { label: 'Courses & Syllabi', url: '/courses-syllabi' },
  academics: { label: 'Academics', url: '/academics', landing: 'Faculties, departments, centres, colleges, academic calendar and programmes of the University of Delhi.' },
  research: { label: 'Research', url: '/research', landing: 'Research councils, ethics, intellectual property, grants, guidelines and opportunities at the University of Delhi.' },
  depts: { label: 'Departments', url: '/departments', related: false },
  important: { label: 'Important Links', url: '/important-links', landing: 'Quick links for students, staff and visitors of the University of Delhi.' },
  amenities: { label: 'Amenities', url: '/amenities', landing: 'Centres, services and facilities on the campuses of the University of Delhi — computing, health, hostels, guest houses, placement, press, radio and more.' },
  campuses: { label: 'Campuses', url: '/campuses', landing: 'The North, South, East and West campuses of the University of Delhi.' },
  libraries: { label: 'Libraries', url: '/libraries', menu: 'Libraries', landing: 'The Delhi University Library System (DULS), e-library, e-books, e-resources and research information services available to students, faculty and researchers.' },
  alumni: { label: 'Alumni', url: '/alumni', menu: 'Alumni', landing: 'Stay connected with the University of Delhi — events, reunions, mentoring and news for DU alumni across the world are on the Alumni website.' },
  news: { label: 'News & Events', url: '/news' },
}
const MENU_SECTION: Record<string, [string, Kind]> = {
  'About DU': ['about', 'rich'],
  Administration: ['admin', 'rich'],
  Tenders: ['tenders', 'tenders'],
  'Courses & Syllabi': ['courses', 'docs'],
  Academics: ['academics', 'rich'],
  Research: ['research', 'rich'],
  'News & Events': ['news', 'news'],
  Amenities: ['amenities', 'rich'],
  Campuses: ['campuses', 'rich'],
  Libraries: ['libraries', 'rich'],
  Alumni: ['alumni', 'rich'],
}
/** Pages that already have structured directories built by seed-du-pages (kept as they are). */
const KEEP_SLUGS = new Set(['academics/colleges', 'departments'])
const D: any = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'docs/du-redesign/mockup/data.json'), 'utf8'))
/** du.ac.in news articles copied as pages (source "news:<articleid>"); others stay links to du.ac.in. */
const NEWS_SLUG: Record<string, string> = {
  '18941': 'news/103rd-annual-convocation',
  '19155': 'news/refund-of-fee-2026-27',
}
const newsUrl = (id: string) => `${BASE}?mact=News,cntnt01,detail,0&cntnt01articleid=${id}&cntnt01returnid=219`
const slugOf = (page: string) => (page.startsWith('news:') ? NEWS_SLUG[page.slice(5)] : duHref(`${BASE}?page=${page}`).replace(/^\//, ''))
const pageParam = (href?: string) => decodeURIComponent((href || '').match(/[?&]page=([^&#]+)/)?.[1] || '')

const SOURCES: Src[] = []
for (const m of D.menus || []) {
  const sec = MENU_SECTION[m.label]
  if (!sec) continue
  for (const l of m.links || []) {
    const page = pageParam(l.href)
    if (page) SOURCES.push({ page, section: sec[0], kind: sec[1], title: clean(l.label) })
  }
}
// Sidebar "Related pages" of the Administration section, section landings and sub-pages.
for (const page of ['librarian', 'deans', 'administrative-offices', 'Committees', 'statutory-bodies', 'ombudsperson', 'organogram-chart', 'controller-of-examination'])
  if (!SOURCES.some((s) => s.page.toLowerCase() === page.toLowerCase())) SOURCES.push({ page, section: 'admin', kind: 'rich' })
SOURCES.push({ page: 'tenders-and-quotations', section: 'tenders', kind: 'rich', title: 'Tenders & Quotations' })
SOURCES.push({ page: 'general-branch-2', section: 'tenders', kind: 'rich', title: 'Procurement Policy' })
SOURCES.push({ page: 'syllabi', section: 'courses', kind: 'rich', title: 'Courses & Syllabi' })
SOURCES.push({ page: 'cbcs-syllabus', section: 'courses', kind: 'docs', title: 'CBCS Syllabus' })
// Header "Departments" panel (80 department pages) and the du.ac.in pages behind "Important Links".
for (const g of D.departments || []) for (const l of g.links || []) if (pageParam(l.href)) SOURCES.push({ page: pageParam(l.href), section: 'depts', kind: 'rich', title: clean(l.label) })
for (const g of D.important || []) for (const l of g.links || []) if (pageParam(l.href)) SOURCES.push({ page: pageParam(l.href), section: 'important', kind: 'rich', title: clean(l.label) })
{
  // one source per page (first menu wins), never overwrite the structured directories
  const seen = new Set<string>()
  const dedup = SOURCES.filter((s) => {
    const k = s.page.toLowerCase()
    if (seen.has(k) || KEEP_SLUGS.has(duHref(`${BASE}?page=${s.page}`).replace(/^\//, ''))) return false
    seen.add(k)
    return true
  })
  SOURCES.splice(0, SOURCES.length, ...dedup)
}

/* ------------------------------------------------------------------ fetching */
async function fetchText(url: string, file: string): Promise<string> {
  if (!refresh && fs.existsSync(file)) return fs.readFileSync(file, 'utf8')
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (content migration)' } })
      if (r.ok) {
        const t = await r.text()
        fs.writeFileSync(file, t)
        return t
      }
    } catch {}
    await new Promise((res) => setTimeout(res, 1500))
  }
  throw new Error(`fetch failed: ${url}`)
}
const fetchPage = (page: string) =>
  fetchText(page.startsWith('news:') ? newsUrl(page.slice(5)) : `${BASE}?page=${encodeURIComponent(page)}`, path.join(CACHE, `${page.replace(/[^\w.-]/g, '_')}.html`))

// Footer / utility pages on www.du.ac.in that were placeholders until now.
for (const page of ['students-grievance-redressal', 'samarthdu', 'university-of-delhi-foundation', 'udhmodya-foundation', 'du-kulgeet', 'privacy-policy', 'disclaimer', 'examination-results'])
  if (!SOURCES.some((s) => s.page.toLowerCase() === page)) SOURCES.push({ page, section: 'important', kind: 'rich' })
// Deeper pages found by a headless crawl of www.du.ac.in (empty shells on du.ac.in left out).
const DEEP: [string, string, string?][] = [
  ['3_appendix-iii-syllabi-ec-meeting-minutes-dated-18.08.2022', 'admin'],
  ['annexures-of-meeting-of-executive-council-of-july-2021-2019', 'admin'],
  ['academics-2', 'academics', 'Academics at DU'],
  ['list-of-department', 'academics'],
  ['centre-for-science-education-communication', 'academics'],
  ['developing-countries-research-centre', 'academics'],
  ['women-studies-development-centre-wsdc', 'academics'],
  ['dr.-b.r.-ambedkar-center-for-biomedical-research-acbr', 'academics'],
  ['Amenities-2', 'amenities', 'Amenities at DU'],
  ['ambedkar-ganguly-students-house-for-women', 'amenities'],
  ['Visitors-Gallery', 'about'],
  ['innovations-du', 'research'],
  ['notifications', 'important'],
  ['special-summary-revision-of-electoral-rolls-2021', 'important'],
  ['sanctioned-posts', 'important'],
  ['application-form-for-refund-of-fees', 'important'],
  ['regarding-book-swachh-bharat-sankalp-se-siddhi', 'important'],
  ['welfare-measure-2', 'important'],
  ['evm-vvpat-election-commission-of-india', 'important'],
  ['financial-estimatesannual-accountsexpenditure-details-notificationsminutesrulese-procurement-integrity-pledge-central-vigilance-commission', 'important'],
]
for (const [page, section, title] of DEEP) SOURCES.push({ page, section, kind: 'rich', title })
SOURCES.push({ page: 'news:18941', section: 'news', kind: 'rich', title: '103rd Annual Convocation' })
SOURCES.push({ page: 'news:19155', section: 'news', kind: 'rich', title: 'Notice Regarding Refund of Fee 2026-27' })
// Second level: www.du.ac.in sub-pages linked from the body of a copied page join that page's section.
// ponytail: one level deep only; third-level links stay pointing at du.ac.in.
{
  const seen = new Set(SOURCES.map((s) => slugOf(s.page)))
  for (const s of [...SOURCES]) {
    if (s.kind === 'tenders' || s.kind === 'news') continue
    const $ = cheerio.load(await fetchPage(s.page).catch(() => ''))
    const body = $('#generic .main-body').length ? $('#generic .main-body') : $('.search-light-cont')
    body.find('a[href]').each((_, a) => {
      const h = $(a).attr('href') || ''
      if (/^https?:/i.test(h) && !/\/\/(www\.)?du\.ac\.in\/index\.php/i.test(h)) return
      const page = pageParam(h).trim()
      if (!page || seen.has(slugOf(page)) || KEEP_SLUGS.has(slugOf(page))) return
      seen.add(slugOf(page))
      SOURCES.push({ page, section: s.section, kind: s.kind === 'docs' ? 'docs' : 'rich' })
    })
  }
}

/* ------------------------------------------------------------------ links */
const existing = new Set((await payload.find({ collection: 'du-pages', limit: 5000, depth: 0, pagination: false, select: { slug: true } as any })).docs.map((d: any) => d.slug))
const ours = new Set(SOURCES.map((s) => slugOf(s.page)))

/** Absolute du.ac.in URL → local route when that page exists here, else the original URL. */
function mapHref(raw?: string): string {
  const h = clean(raw)
  if (!h || h.startsWith('#') || /^javascr?ipt:/i.test(h)) return ''
  if (/^(mailto|tel):/i.test(h)) return h
  let abs: string
  try {
    abs = new URL(h.replace(/\\/g, '/'), BASE).href
  } catch {
    return ''
  }
  abs = abs.replace(/^https?:\/\/(www\.|dubackup\.)?du\.ac\.in/i, 'https://www.du.ac.in')
  const article = /du\.ac\.in\/index\.php\?[^#]*mact=News/i.test(abs) && abs.match(/articleid=(\d+)/)?.[1]
  if (article && NEWS_SLUG[article]) return `/${NEWS_SLUG[article]}`
  if (/[?&]page=/.test(abs) && /du\.ac\.in\/index\.php/i.test(abs)) {
    const local = duHref(abs)
    const slug = local.replace(/^\//, '').split(/[?#]/)[0]
    if (ours.has(slug) || existing.has(slug)) return local
    return abs
  }
  if (/^https:\/\/www\.du\.ac\.in\/?(index\.php)?$/i.test(abs)) return '/'
  return abs
}

/* ------------------------------------------------------------------ media */
const mediaCache = new Map<string, any>()
async function media(src: string | undefined, alt = ''): Promise<any | null> {
  const url = mapHref(src)
  if (!/^https?:/i.test(url) || !/\.(jpe?g|png|gif|webp)(\?|$)/i.test(url)) return null
  const yt = url.match(/img\.youtube\.com\/vi\/([\w-]+)\//)?.[1]
  const name = yt ? `yt-${yt}.jpg` : decodeURIComponent(url.split('?')[0].split('/').pop() || '').replace(/[^\w.-]+/g, '-')
  if (mediaCache.has(name)) return mediaCache.get(name)
  let doc: any = (await payload.find({ collection: 'du-media', where: { filename: { equals: name } }, limit: 1, depth: 0 })).docs[0]
  if (!doc) {
    const file = path.join(CACHE, 'img', name)
    if (!fs.existsSync(file)) {
      const r = await fetch(encodeURI(decodeURI(url))).catch(() => null)
      if (!r?.ok) {
        log('  ! image failed', url)
        mediaCache.set(name, null)
        return null
      }
      fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()))
    }
    try {
      doc = await payload.create({ collection: 'du-media', data: { alt: clean(alt) }, filePath: file })
    } catch (e: any) {
      log('  ! upload failed', name, e?.message)
      doc = null
    }
  }
  mediaCache.set(name, doc)
  return doc
}

/* ------------------------------------------------------------------ html helpers */
type $T = cheerio.CheerioAPI
const hiddenGroups = new Map<string, string>()
/** Loose name key: letters only, first 7 (tolerates "Mansarover" vs "Mansarowar"). */
const nameKey = (s: string) => clean(s).toLowerCase().replace(/[^a-z]/g, '').slice(0, 7)
function mainBody(html: string): { $: $T; mb: cheerio.Cheerio<any>; title: string } {
  const $ = cheerio.load(html)
  const title = clean($('title').text()).replace(/\s*-\s*Delhi University$/i, '')
  // regular pages use .main-body; directory pages (Faculties, Centres/Institutes) use .search-light-cont
  const mb = $('#generic .main-body').length ? $('#generic .main-body').first() : $('.search-light-cont').first()
  mb.find('.search-light-bg-head, #NewsPostDetailTitle, #NewsPostDetailHorizRule, .share-generic, .footnote').remove()
  // Older, commented-out lists sometimes still hold the grouping the visible cards lost
  // (Hostels: "<strong>NORTH CAMPUS</strong><ul><li>…"). Keep name → group for peopleTable.
  hiddenGroups.clear()
  mb.find('*').addBack().contents().filter((_, n: any) => n.type === 'comment').each((_, n: any) => {
    const $c = cheerio.load(n.data || '')
    $c('strong, b, h3, h4').each((_, h) => {
      const g = clean($c(h).text())
      if (!/campus/i.test(g) || g.length > 40) return
      const ul = $c(h).closest('p').length ? $c(h).closest('p').nextAll('ul').first() : $c(h).nextAll('ul').first()
      ul.find('li').each((_, li) => {
        hiddenGroups.set(nameKey($c(li).text()), g.replace(/\b([A-Z])([A-Z]+)\b/g, (_, a, b) => a + b.toLowerCase()))
      })
    })
  })
  mb.find('*').contents().filter((_, n: any) => n.type === 'comment').remove()
  mb.contents().filter((_, n: any) => n.type === 'comment').remove()
  // CMS gallery-plugin errors, "0 images" counters and stray "-->" left by broken comments
  mb.find('*').addBack().contents().each((_, n: any) => {
    if (n.type !== 'text') return
    n.data = n.data.replace(/The directory '[^']*' does not exist\.?\s*(Check your parameters\.?)?/g, '').replace(/-->/g, '')
    if (/^\s*\d+ images?\s*$/.test(n.data)) n.data = ''
  })
  // embedded apps (question-paper search, galleries) can't be copied: link to them instead
  mb.find('iframe').each((_, f) => {
    const src = clean($(f).attr('src'))
    $(f).replaceWith(src && !/slideshow/.test(src) ? `<p><a href="${src}" target="_blank">Open ${title || 'the embedded page'} ↗</a></p>` : '')
  })
  mb.find('.nav-pills a[href^="#"], [role=tablist] a[href^="#"]').each((_, a) => {
    const pane = mb.find(`[id="${($(a).attr('href') || '').slice(1)}"]`)
    const label = clean($(a).text())
    if (pane.length && label) pane.prepend(`<h3>${label}</h3>`)
  })
  mb.find('.depart-info-list').each((_, li) => {
    const k = clean($(li).find('h4').first().text())
    const v = $(li).find('.sub-text').first()
    if (k) $(li).replaceWith(`<li><strong>${k}:</strong> ${v.html() || clean($(li).text().replace(k, ''))}</li>`)
  })
  mb.find('.light-heading-text').remove()
  mb.find('.nav-pills,[role=tablist],script,style,noscript,em.fa,em.far,em.fas,i.fa,i.far,i.fas,.linebreak').remove()
  mb.find('img').filter((_, e) => /icon|new\.gif|blink|bullet|arrow/i.test(`${$(e).attr('src')} ${$(e).attr('class')}`)).remove()
  return { $, mb, title }
}
const yearOf = (url: string, t: string) =>
  (decodeURIComponent(url.split('/').pop() || '').match(/(?:^|[^\d])\d{4}(20[0-3]\d)(?:[^\d]|$)/)?.[1] || t.match(/\b(20[0-3]\d)\b/)?.[1] || url.match(/\/(20[0-3]\d)\//)?.[1] || '')

/** Turn an HTML <table> into duTable columns + rows (first row = header). */
function tableData($: $T, t: any): { columns: string[]; rows: Cell[][] } | null {
  const trs = $(t).find('tr').filter((_, r) => clean($(r).text()) !== '' || $(r).find('a,img').length > 0).toArray()
  if (trs.length < 2) return null
  const cellsOf = (r: any) => $(r).children('td,th').toArray()
  const width = Math.max(...trs.map((r) => cellsOf(r).length))
  if (width < 2) return null
  const head = cellsOf(trs[0])
  const hasHead = $(trs[0]).find('th').length > 0 || head.every((c) => $(c).find('a').length === 0 && clean($(c).text()))
  const columns = hasHead && head.length === width ? head.map((c, i) => clean($(c).text()) || `Column ${i + 1}`) : Array.from({ length: width }, (_, i) => (i === 0 ? 'Item' : `Details ${i}`))
  const rows: Cell[][] = []
  const valOf = (c: any): Cell => {
    const as = $(c).find('a[href]').toArray().filter((a) => mapHref($(a).attr('href')))
    const tx = clean($(c).text())
    if (as.length === 1) return { text: tx || clean($(as[0]).text()), url: mapHref($(as[0]).attr('href')) }
    return tx
  }
  const spans: ({ v: Cell; left: number } | undefined)[] = [] // rowspan cells still covering rows below
  for (const r of hasHead ? trs.slice(1) : trs) {
    const cells = cellsOf(r)
    const spanning = spans.some((s) => s && s.left > 0)
    if (cells.length === 1 && width > 1 && !spanning) {
      // single spanning cell = group label row; keep it as a row with the text in column 1
      const tx = clean($(cells[0]).text())
      if (tx) rows.push([tx])
      continue
    }
    const out: Cell[] = []
    const own = new Set<number>()
    for (let col = 0, ci = 0; ci < cells.length || (spans[col]?.left ?? 0) > 0; ) {
      const s = spans[col]
      if (s && s.left > 0) {
        out[col++] = s.v
        s.left--
        continue
      }
      const c = cells[ci++]
      const v = valOf(c)
      const rs = Number($(c).attr('rowspan')) || 1
      for (let k = 0; k < (Number($(c).attr('colspan')) || 1); k++) {
        spans[col] = rs > 1 ? { v, left: rs - 1 } : undefined
        own.add(col)
        out[col++] = k ? '' : v
      }
    }
    const txt = (c: Cell | undefined) => (typeof c === 'string' ? c : c?.text || '')
    const prev = rows[rows.length - 1]
    if (width > 1 && txt(out[0]) && out.slice(1).every((c) => !txt(c))) {
      rows.push([txt(out[0])]) // only the first cell filled = group label row
      continue
    }
    if ((!own.has(0) || (!txt(out[0]) && !$(cells[0]).find('img,a').length)) && prev && prev.length > 1) {
      // continuation of the row above (first cell empty or spanning down): append the extra values there
      for (const i of own) {
        const t = txt(out[i])
        if (!t) continue
        const p = prev[i]
        prev[i] = !p ? out[i] : typeof p === 'string' ? `${p}, ${t}` : { ...p, text: `${p.text}, ${t}` }
      }
      continue
    }
    rows.push(Array.from(out, (x) => x ?? ''))
  }
  return rows.length ? { columns, rows } : null
}

/* ------------------------------------------------------------------ prose → blocks */
const INLINE = new Set(['a', 'span', 'strong', 'b', 'em', 'i', 'u', 'br', 'sup', 'sub', 'small', 'code', 'font'])

function prepare($: $T, root: cheerio.Cheerio<any>): string {
  // headings from accordions / collapses
  root.find('.accordion-heading, [data-toggle=collapse]').each((_, e) => {
    const tx = clean($(e).text()).replace(/^\+\s*/, '')
    const a = $(e).find('a[href]').first()
    // a toggle that wraps a real link is a list entry, not a heading
    if (a.length && mapHref(a.attr('href'))) $(e).replaceWith(`<p><a href="${a.attr('href')}" target="_blank">${clean(a.text()) || tx}</a></p>`)
    else $(e).replaceWith(tx ? `<h3>${tx}</h3>` : '')
  })
  root.find('.card-phone').each((_, e) => {
    $(e).replaceWith(`<p>Phone: ${clean($(e).text())}</p>`)
  })
  root.find('.card-email').each((_, e) => {
    const em = clean($(e).text())
    $(e).replaceWith(/@/.test(em) ? `<p>Email: <a href="mailto:${em}">${em}</a></p>` : `<p>${em}</p>`)
  })
  root.find('.profile-des').each((_, e) => {
    $(e).replaceWith(`<p><strong>${clean($(e).text())}</strong></p>`)
  })
  root.find('h1#head, h3#head').remove() // page title is rendered by duHeading
  root.find('h1,h5,h6').each((_, e) => {
    e.tagName = 'h3'
  })
  root.find('a').each((_, a) => {
    const href = mapHref($(a).attr('href'))
    if (!href || !clean($(a).text())) {
      $(a).replaceWith($(a).html() || '')
      return
    }
    const ext = /^https?:/.test(href) || $(a).attr('target') === '_blank'
    for (const k of Object.keys(a.attribs)) delete a.attribs[k]
    a.attribs.href = href.replace(/ /g, '%20')
    if (ext) a.attribs.target = '_blank'
  })
  root.find('*').each((_, e: any) => {
    if (e.tagName !== 'a' && e.tagName !== 'img') for (const k of Object.keys(e.attribs || {})) if (k !== 'data-mark') delete e.attribs[k]
  })
  for (let i = 0; i < 8; i++)
    root.find('div,section,article,header,footer,figure,figcaption,main,aside,nav,center,font,tbody,thead,tr,td,th,table').each((_, e) => {
      $(e).replaceWith(` ${$(e).html() || ''} `)
    })
  root.find('p,li,h2,h3,h4').each((_, p) => {
    if (!clean($(p).text()) && !$(p).find('img,span[data-mark]').length) $(p).remove()
  })
  // wrap loose inline runs in <p>
  const out: string[] = []
  let run = ''
  const flush = () => {
    if (clean(cheerio.load(run).text()) || /data-mark/.test(run)) out.push(`<p>${run.trim()}</p>`)
    run = ''
  }
  root.contents().each((_, n: any) => {
    if (n.type === 'text') run += $.html(n)
    else if (n.type === 'tag' && INLINE.has(n.tagName)) run += $.html(n)
    else if (n.type === 'tag') {
      flush()
      out.push($.html(n))
    }
  })
  flush()
  return out.join('\n').replace(/&nbsp;/g, ' ').replace(/(<br\s*\/?>\s*){2,}/g, '<br>')
}

const MARK = /@@(IMG|TBL)(\d+)@@/g
/** Walk lexical tree; pull out @@IMGn@@ / @@TBLn@@ markers, returning them per top-level node. */
function takeMarks(node: any, found: string[]) {
  if (!node || typeof node !== 'object') return
  if (typeof node.text === 'string' && MARK.test(node.text)) {
    node.text = node.text.replace(MARK, (m: string) => (found.push(m), '')).replace(/\s{2,}/g, ' ')
  }
  MARK.lastIndex = 0
  if (Array.isArray(node.children)) {
    node.children.forEach((c: any) => takeMarks(c, found))
    node.children = node.children.filter((c: any) => !(c.type === 'text' && !c.text.trim() && c === node.children[node.children.length - 1] && node.children.length > 1))
  }
}
const isEmptyNode = (n: any): boolean =>
  n.type !== 'upload' && n.type !== 'horizontalrule' && !JSON.stringify(n.children || []).match(/"text":"[^"]*[^"\s]/)

async function proseBlocks($: $T, root: cheerio.Cheerio<any>, pageTitle: string): Promise<any[]> {
  const imgs: any[] = []
  const tables: { columns: string[]; rows: Cell[][] }[] = []
  // data tables → markers; layout tables are unwrapped by prepare()
  root.find('table').toArray().reverse().forEach((t) => {
    if ($(t).find('table').length) return
    const data = tableData($, t)
    const imgCount = $(t).find('img').length
    if (data && imgCount === 0) {
      tables.push(data)
      $(t).replaceWith(`<p><span data-mark="1">@@TBL${tables.length - 1}@@</span></p>`)
    }
  })
  // cover image + document link layouts (handbooks, plans, memoir) → Cover · Document table
  for (const t of root.find('table').toArray().reverse()) {
    if (!$(t).closest('body').length || $(t).find('table').length) continue
    const ims = $(t).find('img').toArray()
    if (!ims.length) continue
    const pairs = ims.map((im) => {
      const a = $(im).closest('a[href]').length ? $(im).closest('a[href]') : $(im).nextAll('a[href]').first()
      return { im, a }
    })
    if (pairs.some((p) => !p.a.length || !mapHref(p.a.attr('href')))) continue
    const rows: Cell[][] = []
    for (const { im, a } of pairs) {
      const label = clean(a.text()) || pageTitle
      const doc = await media($(im).attr('src'), label)
      rows.push([doc ? { img: doc.url, text: label } : '', { text: label, url: mapHref(a.attr('href')) }])
    }
    tables.push({ columns: ['Cover', 'Document'], rows })
    $(t).replaceWith(`<p><span data-mark="1">@@TBL${tables.length - 1}@@</span></p>`)
  }
  for (const im of root.find('img').toArray()) {
    const doc = await media($(im).attr('src'), $(im).attr('alt') || pageTitle)
    if (doc) {
      imgs.push(doc)
      $(im).replaceWith(`<span data-mark="1">@@IMG${imgs.length - 1}@@</span>`)
    } else $(im).remove()
  }
  const html = prepare($, root)
  if (!clean(cheerio.load(html).text())) return []
  const state: any = convertHTMLToLexical({ editorConfig, html, JSDOM: JSDOM as any })
  const blocks: any[] = []
  let cur: any[] = []
  const flushRich = () => {
    // drop headings with nothing under them (accordion titles whose panels moved into a table)
    const kids = cur.filter((n) => !isEmptyNode(n)).filter((n, i, all) => n.type !== 'heading' || (all[i + 1] && !(all[i + 1].type === 'heading' && all[i + 1].tag <= n.tag)))
    if (kids.length) blocks.push({ blockType: 'duRich', body: rich(kids), sec: { band: 'white' } })
    cur = []
  }
  for (const node of state?.root?.children || []) {
    const marks: string[] = []
    takeMarks(node, marks)
    for (const m of marks) {
      const [, kind, n] = m.match(/@@(IMG|TBL)(\d+)@@/)!
      if (kind === 'IMG') cur.push({ type: 'upload', version: 3, format: '', relationTo: 'du-media', value: imgs[+n].id, fields: {} })
      else {
        flushRich()
        const t = tables[+n]
        blocks.push(tableBlock(t.columns, t.rows, { noun: t.columns[0] === 'Cover' ? 'documents' : 'rows', filters: [] }))
      }
    }
    if (!isEmptyNode(node)) cur.push(node)
  }
  flushRich()
  return blocks
}

function tableBlock(columns: string[], rows: Cell[][], o: { title?: string; noun: string; filters: string[]; pageSize?: number }) {
  const big = rows.length > 8
  return {
    blockType: 'duTable',
    head: o.title ? { title: o.title } : undefined,
    columns: columns.map((label) => ({ label, filter: o.filters.includes(label) })),
    rows,
    searchable: big,
    exportable: big,
    pageSize: o.pageSize || (rows.length <= 40 ? 40 : 25),
    noun: o.noun,
    sec: { band: 'white' },
  }
}

/* ------------------------------------------------------------------ people cards → table */
async function peopleTable($: $T, mb: cheerio.Cheerio<any>) {
  const cards = mb.find('.card-depart').filter((_, c) => $(c).find('.card-title').length > 0 && $(c).find('img').length > 0).toArray()
  if (cards.length < 3) return null
  const accordion = cards.some((c) => $(c).closest('.collapse').length > 0)
  const rows: Cell[][] = []
  for (const c of cards) {
    const panel = $(c).closest('.collapse')
    const pid = panel.attr('id')
    // group = accordion title, else the short heading text just before the card row (e.g. "NORTH CAMPUS")
    const before = clean($(c).closest('.row').prevAll().filter((_, e) => clean($(e).text()) !== '').first().text())
    const group = pid ? clean(mb.find(`[data-target="#${pid}"], [href="#${pid}"]`).first().text()).replace(/^\+\s*/, '') : before.length > 2 && before.length < 40 ? before.replace(/\b([A-Z])([A-Z]+)\b/g, (_, a, b) => a + b.toLowerCase()) : ''
    const name = clean($(c).find('.card-title').first().text())
    const desig = clean($(c).find('.card-title').first().nextAll('p').first().text() || $(c).find('.card-nav').first().text()).replace(/^Designation\s*>\s*/i, '')
    const profile = mapHref($(c).find('a.btn[href], a[href]:contains("Profile")').first().attr('href'))
    const phone = clean($(c).find('.card-phone').text()).replace(/^Tel:\s*/i, '')
    const email = clean($(c).find('.card-email').text())
    const photo = await media($(c).find('img').not('.card-phone-icon,.card-email-icon').first().attr('src'), name)
    rows.push([photo ? { img: photo.url, text: name } : '', profile && !/^mailto:/.test(profile) ? { text: name, url: profile } : name, desig, phone, !email ? '' : /@/.test(email) ? { text: email, url: `mailto:${email}` } : /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(email) ? { text: email, url: /^http/i.test(email) ? email : `http://${email}` } : email, group || hiddenGroups.get(nameKey(name)) || ''])
    $(c).closest('.col-lg-4, .col-lg-3, .col-md-4').remove()
    $(c).remove()
  }
  // drop collapse headings whose panels are now empty
  mb.find('.collapse').each((_, p) => {
    if (!clean($(p).text())) {
      const id = $(p).attr('id')
      if (id) mb.find(`[data-target="#${id}"], [href="#${id}"]`).closest('div').remove()
      $(p).remove()
    }
  })
  const hasEmail = rows.some((r) => typeof r[4] === 'object' && /^mailto:/.test((r[4] as any)?.url || ''))
  const labels = ['Photo', 'Name', 'Designation', 'Phone', hasEmail ? 'Email' : 'Website', accordion ? 'Office' : rows.every((r) => !r[5] || /campus/i.test(r[5] as string)) ? 'Campus' : 'Section']
  const keep = labels.map((_, i) => i).filter((i) => i === 1 || rows.some((r) => r[i]))
  const people = keep.includes(2)
  return tableBlock(keep.map((i) => labels[i]), rows.map((r) => keep.map((i) => r[i] || '—')), { noun: people ? 'people' : 'entries', filters: keep.includes(5) ? [labels[5]] : [], pageSize: 60 })
}

/* ------------------------------------------------------------------ tenders */
function tenderRows($: $T, mb: cheerio.Cheerio<any>, category: string): Cell[][] {
  return mb
    .find('li.ma_news')
    .toArray()
    .map((li) => {
      const a = $(li).find('a').first()
      const title = clean(a.attr('title') || a.text())
      const posted = clean($(li).find('.news-date').text()).replace(/^posted on\s*/i, '')
      const m = title.match(/^(.*\S)\s+[-–]\s+([^-–]{3,90})$/)
      const dept = m ? clean(m[2]).replace(/^\(|\)$/g, '') : ''
      const url = clean(a.attr('href'))
      return [{ text: title, url: url ? new URL(url, BASE).href : '' }, dept || '—', posted, posted.match(/(20\d{2})/)?.[1] || '', category] as Cell[]
    })
}

/* ------------------------------------------------------------------ syllabi documents */
function docRows($: $T, mb: cheerio.Cheerio<any>): Cell[][] {
  const rows: Cell[][] = []
  const seen = new Set<string>()
  let category = ''
  let subject = ''
  const push = (title: string, url: string) => {
    title = clean(title).replace(/\s*[|]\s*$/, '')
    if (!title || title.length < 2) return
    const key = `${title}|${url}`
    if (seen.has(key)) return
    seen.add(key)
    rows.push([url ? { text: title, url } : title, category || '—', subject, yearOf(url, title)])
  }
  /** One "line" of content: links become rows; bold-only / short text sets the subject. */
  const line = (html: string) => {
    const $l = cheerio.load(`<div>${html}</div>`)
    const links = $l('a[href]').toArray().filter((a) => mapHref($l(a).attr('href')))
    const all = clean($l('div').text())
    if (!all) return
    if (!links.length) {
      const bold = clean($l('strong,b,em,i').text())
      if ((bold && bold.length >= all.length - 2) || /:$/.test(all)) subject = all.replace(/:$/, '')
      else push(all, '')
      return
    }
    const prefix = clean($l('div').clone().find('a').remove().end().text()).replace(/[-–:|]+\s*$/, '').trim()
    for (const a of links) {
      const t = clean($l(a).text())
      push(t.length < 18 && prefix && prefix.length < 80 ? `${prefix} – ${t}` : t || prefix, mapHref($l(a).attr('href')))
    }
  }
  const walk = (el: any) => {
    for (const n of $(el).contents().toArray() as any[]) {
      if (n.type === 'text') {
        if (clean(n.data)) line(n.data)
        continue
      }
      if (n.type !== 'tag') continue
      const $n = $(n)
      const cls = $n.attr('class') || ''
      if (/accordion-heading/.test(cls) || $n.is('[data-toggle=collapse]') || /^h[1-6]$/.test(n.tagName)) {
        const tx = clean($n.text()).replace(/^\+\s*/, '')
        if (tx && !$n.is('#head')) {
          category = tx
          subject = ''
        }
        continue
      }
      if (n.tagName === 'tr') {
        const tds = $n.children('td,th').toArray()
        if (tds.length === 1 && !$(tds[0]).find('a').length) {
          const tx = clean($(tds[0]).text())
          if (tx) (subject = tx), (category = category || tx)
          continue
        }
        if (tds.length >= 2 && !$(tds[0]).find('a').length && clean($(tds[0]).text()).length < 90) {
          subject = clean($(tds[0]).text())
          tds.slice(1).forEach((td) => walk(td))
          continue
        }
      }
      const blockKids = $n.children('p,div,ul,ol,li,table,tbody,tr,td,h1,h2,h3,h4,h5,h6').length
      if ((['p', 'li', 'td', 'th'].includes(n.tagName) || n.tagName === 'div') && !blockKids) {
        ;($n.html() || '').split(/<br\s*\/?>/i).forEach(line)
        continue
      }
      if (n.tagName === 'p' && blockKids === 0) continue
      walk(n)
    }
  }
  walk(mb[0])
  return rows
}

function docTable(rows: Cell[][], title?: string) {
  const hasSubject = rows.filter((r) => r[2]).length > rows.length * 0.2
  const hasYear = rows.filter((r) => r[3]).length > rows.length * 0.3
  const cats = new Set(rows.map((r) => r[1]))
  const keep = [0, 1, ...(hasSubject ? [2] : []), ...(hasYear ? [3] : [])]
  const columns = ['Document', 'Category', 'Subject / Department', 'Year'].filter((_, i) => keep.includes(i))
  const filters = [...(cats.size > 1 ? ['Category'] : []), ...(hasYear ? ['Year'] : []), ...(hasSubject && !(cats.size > 1) ? ['Subject / Department'] : [])]
  const out = rows.map((r) => keep.map((i) => (i === 2 || i === 3 ? (r[i] as string) || '—' : r[i])))
  return tableBlock(cats.size > 1 ? columns : columns.filter((c) => c !== 'Category'), cats.size > 1 ? out : out.map((r) => r.filter((_, i) => keep[i] !== 1)), { title, noun: 'documents', filters })
}

/* ------------------------------------------------------------------ build pages */
const bySection = new Map<string, Src[]>()
for (const s of SOURCES) bySection.set(s.section, [...(bySection.get(s.section) || []), s])
const officers: Cell[][] = []
const allTenders: Cell[][] = []
const titles = new Map<string, string>()

async function upsert(slug: string, data: any) {
  const found = await payload.find({ collection: 'du-pages', where: { slug: { equals: slug } }, limit: 1, depth: 0 })
  if (found.docs[0]) await payload.update({ collection: 'du-pages', id: found.docs[0].id as any, data })
  else await payload.create({ collection: 'du-pages', data })
}

function related(section: string, self: string) {
  if (SECTIONS[section].related === false) return []
  // only pages that exist here (skips du.ac.in 404s)
  const sibs = (bySection.get(section) || []).filter((s) => slugOf(s.page) !== self && (titles.has(slugOf(s.page)) || existing.has(slugOf(s.page))))
  if (!sibs.length) return []
  return [
    {
      blockType: 'duRich',
      head: { title: `More in ${SECTIONS[section].label}` },
      body: rich([list(sibs.map((s) => [linkNode({ label: titles.get(slugOf(s.page)) || s.title || s.page, url: `/${slugOf(s.page)}` })]))]),
      sec: { band: 'tint' },
    },
  ]
}

const built: { slug: string; title: string; section: string; layout: any[]; lead: string }[] = []
for (const src of SOURCES) {
  const slug = slugOf(src.page)
  if ((only && only !== src.page && only !== slug) || !inScope(src.section)) continue
  let html: string
  try {
    html = await fetchPage(src.page)
  } catch (e: any) {
    log('  ! skip', src.page, e.message)
    continue
  }
  const { $, mb, title: docTitle } = mainBody(html)
  const title = clean(src.title && !/^(colleges|engineering department|general branch)$/i.test(src.title) ? src.title : docTitle) || docTitle
  const fullTitle = src.section === 'tenders' && src.kind === 'tenders' ? `Tenders – ${title}` : title
  titles.set(slug, fullTitle)
  const layout: any[] = [{ blockType: 'duHeading', text: fullTitle, level: 'h2' }]

  if (src.kind === 'news') {
    // accordion of categories → one row per item; "Latest" duplicates take their real category
    const byUrl = new Map<string, Cell[]>()
    for (const pane of mb.find('.collapse').toArray()) {
      const id = $(pane).attr('id')
      const cat = clean(mb.find(`[data-target="#${id}"], [href="#${id}"]`).first().text()).replace(/^\+\s*/, '') || title
      for (const r of tenderRows($, $(pane) as any, cat)) {
        const key = `${(r[0] as any).text}|${r[2]}`
        const prev = byUrl.get(key)
        if (!prev || prev[4] === 'Latest') byUrl.set(key, r)
      }
    }
    const rows = [...byUrl.values()].sort((x, y) => Date.parse(y[2] as string) - Date.parse(x[2] as string))
    const cats = new Set(rows.map((r) => r[4]))
    const noun = src.page === 'events' ? 'events' : 'notices'
    layout.push(
      cats.size > 1
        ? tableBlock(['Title', 'Category', 'Posted on', 'Year'], rows.map((r) => [r[0], r[4], r[2], r[3]]), { noun, filters: ['Category', 'Year'] })
        : tableBlock(['Title', 'Posted on', 'Year'], rows.map((r) => [r[0], r[2], r[3]]), { noun, filters: ['Year'] }),
    )
  } else if (src.kind === 'tenders') {
    const rows = tenderRows($, mb, title)
    allTenders.push(...rows)
    layout.push(tableBlock(['Tender', 'Department / College', 'Posted on', 'Year'], rows.map((r) => r.slice(0, 4)), { noun: 'tenders', filters: ['Year', 'Department / College'] }))
  } else if (src.kind === 'docs') {
    const intro = mb.clone()
    const rows = docRows($, mb)
    if (rows.length) layout.push(docTable(rows))
    else layout.push(...(await proseBlocks($, intro, title)))
  } else {
    // officer profile (photo + name + designation + contacts) → collected for the Administration landing
    const prof = mb.find('.profile-image').first()
    if (prof.length && src.section === 'admin') {
      const name = clean(mb.find('.home-title h3, .profile-image h4').first().text())
      const desig = clean(mb.find('.profile-des').first().text()) || title
      const photo = await media(prof.find('img').attr('src'), name)
      if (name) officers.push([photo ? { img: photo.url, text: name } : '', { text: name, url: `/${slug}` }, desig, clean(mb.find('.card-phone').first().text()), (() => { const e = clean(mb.find('.card-email').first().text()); return e ? { text: e, url: `mailto:${e}` } : '' })()])
    }
    // YouTube speech / video lists → Video · Title · Date · Year table
    const vids = mb.find('a[href*="youtu.be/"], a[href*="youtube.com/watch"]').toArray()
    if (vids.length >= 5) {
      const rows: Cell[][] = []
      for (const a of vids) {
        const href = clean($(a).attr('href'))
        const id = href.match(/youtu\.be\/([\w-]{6,})|[?&]v=([\w-]{6,})/)?.slice(1).find(Boolean)
        const t = clean($(a).text())
        if (!id || !t) continue
        const date = t.match(/\(([A-Z][a-z]+ \d{1,2},? \d{4})\)\s*$/)?.[1] || t.match(/\(([^()]*\d{4})\)\s*$/)?.[1] || ''
        const thumb = await media(`https://img.youtube.com/vi/${id}/hqdefault.jpg`, t)
        const label = t.replace(/(\s*\([^()]*\d{4}\))+\s*$/, '') || t
        rows.push([thumb ? { img: thumb.url, text: label } : '', { text: label, url: href }, date || '—', date.match(/(\d{4})/)?.[1] || t.match(/\b(20\d{2})\b/)?.[1] || '—'])
        $(a).closest('[id^="heading"]').parent().remove()
        $(a).closest('li, p').remove()
      }
      layout.push(tableBlock(['Video', 'Title', 'Date', 'Year'], rows, { noun: 'videos', filters: ['Year'], pageSize: 30 }))
    }
    const people = await peopleTable($, mb)
    if (people && src.section === 'depts') {
      // department pages: intro + info first, then the faculty directory
      layout.push(...(await proseBlocks($, mb, title)), { ...people, head: { title: 'Faculty Members' } })
    } else {
      if (people) layout.push(people)
      layout.push(...(await proseBlocks($, mb, title)))
    }
  }
  const lead = clean(mb.text().replace(MARK, '')).slice(0, 200) || `${fullTitle} – University of Delhi.`
  built.push({ slug, title: fullTitle, section: src.section, layout, lead })
  log(`  parsed ${slug.padEnd(42)} ${layout.map((b) => b.blockType.replace('du', '') + (b.rows ? `(${b.rows.length})` : '')).join(' ')}`)
}

for (const b of built) {
  const crumbs = [{ label: 'Home', url: '/' }, ...(SECTIONS[b.section].url !== `/${b.slug}` ? [{ label: SECTIONS[b.section].label, url: SECTIONS[b.section].url }] : []), { label: b.title }]
  const layout = [...b.layout]
  if (b.slug === 'tenders-and-quotations' && allTenders.length) {
    const latest = [...allTenders].sort((x, y) => Date.parse(y[2] as string) - Date.parse(x[2] as string)).slice(0, 150)
    layout.push(tableBlock(['Tender', 'Department / College', 'Posted on', 'Year', 'Category'], latest, { title: 'Latest tenders', noun: 'tenders', filters: ['Category', 'Year'] }))
  }
  await upsert(b.slug, { title: b.title, slug: b.slug, metaDescription: b.lead, breadcrumbs: crumbs, layout: [...layout, ...related(b.section, b.slug)] })
}

// Generated landings (Academics, Research, Important Links): every page of the section.
if (!only)
  for (const [key, sec] of Object.entries(SECTIONS)) {
    if (!sec.landing || !inScope(key)) continue
    const slug = sec.url.slice(1)
    const groups: [string, { label: string; url: string }[]][] =
      key === 'important'
        ? (D.important || []).map((g: any) => [clean(g.heading), (g.links || []).filter((l: any) => clean(l.label)).map((l: any) => ({ label: clean(l.label), url: mapHref(l.href) || l.href }))])
        : sec.menu
          ? // menus that are mostly external portals (Libraries, Alumni): list the menu's own links
            [[sec.label, ((D.menus || []).find((m: any) => m.label === sec.menu)?.links || []).filter((l: any) => clean(l.label)).map((l: any) => ({ label: clean(l.label), url: mapHref(l.href) || l.href }))]]
          : [[sec.label, (bySection.get(key) || []).map((s) => ({ label: titles.get(slugOf(s.page)) || s.title || s.page, url: `/${slugOf(s.page)}` }))]]
    if (key === 'academics') groups[0][1].unshift({ label: 'Colleges A–Z', url: '/academics/colleges' }, { label: 'Departments', url: '/departments' })
    await upsert(slug, {
      title: sec.label,
      slug,
      metaDescription: sec.landing,
      breadcrumbs: [{ label: 'Home', url: '/' }, { label: sec.label }],
      layout: [
        { blockType: 'duHeading', text: sec.label, level: 'h2' },
        { blockType: 'duRich', body: rich([paragraph([textNode(sec.landing)])]), sec: { band: 'white' } },
        ...groups.map(([heading, links], i) => ({
          blockType: 'duRich',
          head: groups.length > 1 ? { title: heading } : undefined,
          body: rich([list(links.map((l) => [linkNode({ label: l.label, url: l.url, newTab: /^https?:/.test(l.url) } as any)]))]),
          sec: { band: i % 2 ? 'tint' : 'white' },
        })),
      ],
    })
  }

// Administration landing: principal officers (from their profile pages) + offices.
if (!only && !sectionsArg && officers.length) {
  await upsert('administration', {
    title: 'Administration',
    slug: 'administration',
    metaDescription: 'Principal officers, deans, administrative offices, committees and statutory bodies of the University of Delhi.',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Administration' }],
    layout: [
      { blockType: 'duHeading', text: 'Administration', level: 'h2' },
      { blockType: 'duRich', body: rich([paragraph([textNode('Principal officers, deans, administrative offices, committees and statutory bodies of the University of Delhi.')])]), sec: { band: 'white' } },
      tableBlock(['Photo', 'Name', 'Designation', 'Phone', 'Email'], officers, { title: 'Principal officers', noun: 'officers', filters: [] }),
      ...related('admin', 'administration').map((r) => ({ ...r, head: { title: 'Offices, bodies & committees' } })),
    ],
  })
}

/* ------------------------------------------------------------------ favicon + footer map */
if (!only && !sectionsArg) {
  const fav = path.resolve('public/du-assets/images/favicon-180.png')
  let favDoc: any = (await payload.find({ collection: 'media', where: { filename: { equals: 'du-favicon.png' } }, limit: 1, depth: 0 })).docs[0]
  if (!favDoc) {
    const tmp = path.join(CACHE, 'du-favicon.png')
    fs.copyFileSync(fav, tmp)
    favDoc = await payload.create({ collection: 'media', data: { alt: 'University of Delhi emblem' } as any, filePath: tmp })
  }
  await payload.updateGlobal({ slug: 'site-settings' as any, data: { favicon: favDoc.id } as any })

  const footer: any = await payload.findGlobal({ slug: 'du-footer' as any, depth: 0 })
  const osm = footer?.osm || {}
  await payload.updateGlobal({
    slug: 'du-footer' as any,
    data: {
      osm: {
        ...osm,
        mode: 'openstreetmap',
        title: osm.title || 'Campus Location Map',
        lat: osm.mode === 'openstreetmap' && osm.lat ? osm.lat : 28.6889,
        lng: osm.mode === 'openstreetmap' && osm.lng ? osm.lng : 77.209,
        zoom: osm.zoom || 15,
        height: osm.height || 300,
        placeLabel: 'North Campus',
        places: [{ label: 'South Campus', lat: 28.5862, lng: 77.1656 }],
      },
    } as any,
  })
}

log(`Done: ${built.length} pages, ${officers.length} officers, ${allTenders.length} tenders, ${mediaCache.size} images.`)
process.exit(0)
