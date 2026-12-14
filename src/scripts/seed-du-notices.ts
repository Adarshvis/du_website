/**
 * Template 5 notices: import du.ac.in's notices, news, press releases, Spotlight, lectures, media clippings,
 * exam notices and events into Template 5 → Notices, and switch the /news and /events pages to the live list.
 *
 *   npm run seed:du-notices              uses the snapshot in src/data/du/notices.json (made on first run)
 *   npm run seed:du-notices -- --refresh  fetches du.ac.in again and rewrites the snapshot first
 *   npm run seed:du-notices -- --dry      parses and reports, writes nothing to the database
 *
 * Safe to run more than once: it only ADDS notices that are not there yet (matched by their du.ac.in article ID,
 * or title + date when DU gives no ID). Notices already in the CMS are never changed, so admins' edits stay.
 *
 * Where things come from on du.ac.in (CMS Made Simple "News" module, one category per post):
 *  - index.php?page=news: Latest, Press Releases, Notifications, Spotlight, Lecture Series, In Media,
 *    and their "(Archives)" sections;
 *  - index.php?page=events: Events, Events (Archives);
 *  - the home page: Exams & Results (it has no section on the News page).
 * DU's "Latest" is a hand-picked list made by posting a notice a second time; here it becomes the
 * "Also show in Latest" tick on the one notice (current Latest only; archived Latest items just keep their category).
 */
process.env.PAYLOAD_PUSH = 'false'
import fs from 'fs'
import path from 'path'
import * as cheerio from 'cheerio'
import { getPayload } from 'payload'

const { default: config } = await import('../payload.config')

const ROOT = 'https://www.du.ac.in/index.php'
const SNAPSHOT = path.resolve(process.cwd(), 'src/data/du/notices.json')
const args = new Set(process.argv.slice(2))
const DRY = args.has('--dry')
const log = (...a: unknown[]) => console.log('[du-notices]', ...a)
const clean = (s?: string | null) => String(s || '').replace(/\s+/g, ' ').trim()

type Raw = { id: number | null; title: string; url: string; posted: string; section: string }
type Item = { id: number | null; title: string; url: string; postedOn: string; category: string; latest: boolean }

/** DU section heading → our category ('latest' / 'latest-archive' are folded into the real categories). */
const SECTION: Record<string, string> = {
  latest: 'latest',
  'latest (archives)': 'latest-archive',
  'press releases': 'press-releases',
  'press release': 'press-releases',
  'press release (archives)': 'press-releases',
  'press releases (archives)': 'press-releases',
  notifications: 'notifications',
  'notifications (archives)': 'notifications',
  spotlight: 'spotlight',
  'spotlight (archives)': 'spotlight',
  'lecture series': 'lecture-series',
  'lecture series (archives)': 'lecture-series',
  'in media': 'in-media',
  'in media (archives)': 'in-media',
  events: 'events',
  'events (archives)': 'events',
  'exams & results': 'exams-results',
}
/** When one DU article sits in two real categories, keep the more specific one. */
const PRIORITY = ['exams-results', 'events', 'press-releases', 'lecture-series', 'in-media', 'notifications', 'spotlight']

async function fetchHtml(page: string): Promise<string> {
  const url = page.startsWith('http') ? page : `${ROOT}?page=${page}`
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; DU-redesign-import)' }, signal: AbortSignal.timeout(60000) })
      if (r.ok) return await r.text()
      log('  ! HTTP', r.status, url)
    } catch (e: any) {
      log('  ! retry', url, e.message)
    }
  }
  throw new Error(`Could not fetch ${url}`)
}

const articleId = (href: string) => Number(href.match(/articleid=(\d+)/i)?.[1]) || null
const absolute = (href: string) => (href ? new URL(href.replace(/&amp;/g, '&'), ROOT).href : '')

/** News / Events page: accordion panes of li.ma_news rows. */
function parseAccordion(html: string): Raw[] {
  const $ = cheerio.load(html)
  const out: Raw[] = []
  $('.collapse').each((_, pane) => {
    const id = $(pane).attr('id')
    if (!id) return
    const section = clean($(`[data-target="#${id}"], [href="#${id}"]`).first().text()).replace(/^\+\s*/, '')
    $(pane)
      .find('li.ma_news')
      .each((__, li) => {
        const a = $(li).find('a').first()
        const href = clean(a.attr('href'))
        out.push({ id: articleId(href), title: clean(a.attr('title') || a.text()), url: absolute(href), posted: clean($(li).find('.news-date').text()).replace(/^posted on\s*/i, ''), section })
      })
  })
  return out
}

/** Home page "Exams & Results" tab: li.ma_news rows; the date sits in a "posted on Aug 2, 2022" button inside the row. */
function parseExams(html: string): Raw[] {
  const $ = cheerio.load(html)
  const out: Raw[] = []
  const seen = new Set<string>()
  $('#pills-examsresults li.ma_news').each((_, li) => {
    const a = $(li).find('a[href]').first()
    const href = clean(a.attr('href'))
    const title = clean(a.attr('title') || $(li).find('h6').first().text())
    const posted = clean($(li).text()).match(/posted on\s+([A-Z][a-z]{2} \d{1,2}, \d{4})/i)?.[1] || ''
    if (!title || !href || seen.has(href)) return
    seen.add(href)
    out.push({ id: articleId(href), title, url: absolute(href), posted, section: 'Exams & Results' })
  })
  return out
}

/** "Dec 9, 2026" → 2026-12-09T06:00Z (11:30 in India, so the date is the same in both time zones). */
function isoDate(posted: string): string {
  const t = Date.parse(`${posted} 06:00:00 UTC`)
  return Number.isNaN(t) ? '' : new Date(t).toISOString()
}

async function scrape(): Promise<Raw[]> {
  log('fetching du.ac.in News, Events and home page…')
  const [news, events, home] = await Promise.all([fetchHtml('news'), fetchHtml('events'), fetchHtml(`${ROOT}`)])
  const raw = [...parseAccordion(news), ...parseAccordion(events), ...parseExams(home)]
  const sections = new Map<string, number>()
  for (const r of raw) sections.set(r.section, (sections.get(r.section) || 0) + 1)
  for (const [s, n] of sections) log(`  ${s}: ${n}`)
  return raw
}

function build(raw: Raw[]): { items: Item[]; skipped: string[] } {
  const skipped: string[] = []
  const key = (r: { id: number | null; title: string; postedOn: string }) => (r.id ? `id:${r.id}` : `t:${r.title.toLowerCase()}|${r.postedOn.slice(0, 10)}`)
  const titleKey = (title: string, postedOn: string) => `${title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()}|${postedOn.slice(0, 10)}`
  const real = new Map<string, Item>()
  const latest: (Item & { archive: boolean })[] = []
  for (const r of raw) {
    const cat = SECTION[r.section.toLowerCase()]
    const postedOn = isoDate(r.posted)
    if (!cat || !r.title || !postedOn) {
      skipped.push(`${r.section} | ${r.title || '(no title)'} | ${r.posted || '(no date)'}`)
      continue
    }
    const it: Item = { id: r.id, title: r.title, url: r.url, postedOn, category: cat, latest: false }
    if (cat === 'latest' || cat === 'latest-archive') {
      latest.push({ ...it, archive: cat === 'latest-archive' })
      continue
    }
    const k = key(it)
    const prev = real.get(k)
    if (!prev || PRIORITY.indexOf(cat) < PRIORITY.indexOf(prev.category)) real.set(k, it)
  }
  // fold DU's "Latest" posts into the real notice (same article, or same title + date); unmatched ones become Notifications
  const byTitle = new Map<string, Item>()
  for (const it of real.values()) byTitle.set(titleKey(it.title, it.postedOn), it)
  for (const l of latest) {
    const hit = real.get(key(l)) || byTitle.get(titleKey(l.title, l.postedOn))
    if (hit) {
      if (!l.archive) hit.latest = true
      continue
    }
    const it: Item = { id: l.id, title: l.title, url: l.url, postedOn: l.postedOn, category: 'notifications', latest: !l.archive }
    real.set(key(it), it)
    byTitle.set(titleKey(it.title, it.postedOn), it)
  }
  const items = [...real.values()].sort((a, b) => b.postedOn.localeCompare(a.postedOn) || (b.id || 0) - (a.id || 0))
  return { items, skipped }
}

// ---------------------------------------------------------------- snapshot
let raw: Raw[]
if (args.has('--refresh') || !fs.existsSync(SNAPSHOT)) {
  raw = await scrape()
  fs.mkdirSync(path.dirname(SNAPSHOT), { recursive: true })
  fs.writeFileSync(SNAPSHOT, JSON.stringify({ source: 'du.ac.in News, Events and home page', fetched: new Date().toISOString().slice(0, 10), items: raw }, null, 1) + '\n')
  log(`snapshot written: ${path.relative(process.cwd(), SNAPSHOT)} (${raw.length} rows)`)
} else {
  const snap = JSON.parse(fs.readFileSync(SNAPSHOT, 'utf8'))
  raw = snap.items
  log(`using snapshot of ${snap.fetched} (${raw.length} rows; --refresh to fetch du.ac.in again)`)
}

const { items, skipped } = build(raw)
const count = (c: string) => items.filter((i) => i.category === c).length
log(`${items.length} notices after merging; Latest ticks: ${items.filter((i) => i.latest).length}`)
for (const c of PRIORITY) log(`  ${c}: ${count(c)}`)
if (skipped.length) log(`skipped ${skipped.length} rows without a known section, title or date:`, skipped.slice(0, 8))
if (DRY) process.exit(0)

// ---------------------------------------------------------------- import
const payload = await getPayload({ config })
const existing = await payload.find({ collection: 'du-notices', limit: 0, pagination: false, draft: true, depth: 0 })
const have = new Set<string>()
for (const d of existing.docs as any[]) {
  if (d.duArticleId) have.add(`id:${d.duArticleId}`)
  have.add(`t:${String(d.title).toLowerCase()}|${String(d.postedOn).slice(0, 10)}`)
}
let added = 0
for (const it of items) {
  if (have.has(it.id ? `id:${it.id}` : `t:${it.title.toLowerCase()}|${it.postedOn.slice(0, 10)}`)) continue
  if (!it.id && have.has(`t:${it.title.toLowerCase()}|${it.postedOn.slice(0, 10)}`)) continue
  await payload.create({
    collection: 'du-notices',
    data: { title: it.title, category: it.category, postedOn: it.postedOn, url: it.url, showInLatest: it.latest, pinned: false, duArticleId: it.id ?? undefined, _status: 'published' } as any,
    context: { import: true },
  })
  added++
  if (added % 100 === 0) log(`  …${added}`)
}
log(`added ${added} notices (${items.length - added} were already there)`)

// ---------------------------------------------------------------- /news and /events → the live list
for (const [slug, scope, fallbackTitle] of [
  ['news', 'notices', 'News'],
  ['events', 'events', 'Events'],
] as const) {
  const r = await payload.find({ collection: 'du-pages', where: { slug: { equals: slug } }, limit: 1, depth: 0 })
  const page: any = r.docs[0]
  if (!page) {
    log(`  page "${slug}" not found; skipped (run seed:du-content first, or add a page with a Notice list block)`)
    continue
  }
  const layout: any[] = Array.isArray(page.layout) ? page.layout : []
  if (layout.some((b) => b?.blockType === 'duNoticeList')) {
    log(`  /${slug} already shows the live list`)
    continue
  }
  const heading = layout.find((b) => b?.blockType === 'duHeading')?.text || page.title || fallbackTitle
  const next = layout
    .filter((b) => b?.blockType !== 'duHeading')
    .map((b) => (b?.blockType === 'duTable' ? { blockType: 'duNoticeList', title: heading, scope } : b))
  if (!next.some((b) => b?.blockType === 'duNoticeList')) next.push({ blockType: 'duNoticeList', title: heading, scope })
  await payload.update({ collection: 'du-pages', id: page.id, data: { layout: next.map(({ id, ...b }: any) => b) } as any })
  log(`  /${slug} now shows the live list ("${heading}")`)
}
process.exit(0)
