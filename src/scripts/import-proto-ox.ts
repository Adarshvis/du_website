/**
 * Imports the Template 2 static prototype (proto-ox/**) into Payload:
 *   - every image used by the pages / header / footer → `ox-media` (deduped by filename, alt from the HTML)
 *   - globals `ox-header`, `ox-footer`, `ox-theme-settings` (from proto-ox/components/shared/*.html)
 *   - one `ox-pages` doc per proto-ox layout (upsert by slug), parsed section by section into ox blocks
 *   - the News article / Event detail templates as Template-2 demo items in `news` / `events` (upsert by slug,
 *     existing USF items are never touched)
 * Rich text is Lexical JSON (convertHTMLToLexical); no HTML strings are stored anywhere.
 * Idempotent — re-running updates in place.
 *
 * Usage: npm run import:proto-ox            (everything)
 *        npm run import:proto-ox -- --only=about   (one page slug; globals/news/events skipped)
 */
process.env.PAYLOAD_PUSH = 'false' // schema is applied with `npm run db:push`; never prompt here
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import * as cheerio from 'cheerio'
import type { AnyNode, Element } from 'domhandler'
import { JSDOM } from 'jsdom'
import { getPayload } from 'payload'
import { convertHTMLToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { oxEditor, oxInlineEditor } from '../blocks/ox/richtext'

const { default: config } = await import('../payload.config')

const ROOT = process.cwd()
const PROTO = path.join(ROOT, 'proto-ox')
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7)

type B = Record<string, any>
type Cheerio = cheerio.Cheerio<any>
const payload = await getPayload({ config })
const fullCfg = await editorConfigFactory.fromEditor({ config: payload.config, editor: oxEditor })
const inlineCfg = await editorConfigFactory.fromEditor({ config: payload.config, editor: oxInlineEditor })

/** Slugs of the Template-2 demo items that stand in for proto-ox news/article and events/event. */
const NEWS_SLUG = 'expert-comment-new-wave-of-populism'
const EVENT_SLUG = 'annual-public-lecture-future-of-cities'

/** proto-ox layout → ox-pages slug (CONTRACT: home / not-found; folders keep their path). */
const PAGES: Record<string, string> = {
  'index.html': 'home',
  'about/index.html': 'about',
  'research/index.html': 'research',
  'staff/index.html': 'staff',
  'content-page/index.html': 'content-page',
  'department/index.html': 'department',
  'news/index.html': 'news',
  'events/index.html': 'events',
  'gallery/index.html': 'gallery',
  'careers/index.html': 'careers',
  'search/index.html': 'search',
  'contact/index.html': 'contact',
  'courses/index.html': 'courses',
  'courses/course/index.html': 'courses/course',
  'people/profile/index.html': 'people/profile',
  'a-z/index.html': 'a-z',
  '404.html': 'not-found',
}

/* ================================================================== helpers */
const clean = (s: string | undefined | null) => (s || '').replace(/[\s ]+/g, ' ').trim()
const log = (...a: any[]) => console.log(...a)
let $: cheerio.CheerioAPI
const txt = (el: any) => clean($(el).text())
/** Text without visually-hidden (.u-sr-only) parts. */
const vis = (el: any) => {
  const c = $(el).clone()
  c.find('.u-sr-only').remove()
  return clean(c.text())
}
const cls = (el: any, c: string) => $(el).hasClass(c)
const iconOf = (el: any) => ($(el).find('use').first().attr('href') || '').replace(/^#i-/, '') || undefined
const nid = () => crypto.randomBytes(12).toString('hex')

/** layouts/<rel> with includes expanded exactly like proto-ox/build.js; {{root}} → '' (root-relative). */
function expand(rel: string): string {
  const inc = (html: string, depth = 0): string =>
    depth > 6 ? html : html.replace(/<!-- @include (\S+) -->/g, (_, f) => inc(fs.readFileSync(path.join(PROTO, f), 'utf8').trimEnd(), depth + 1))
  return inc(fs.readFileSync(path.join(PROTO, 'layouts', rel), 'utf8')).replace(/\{\{root\}\}/g, '')
}

/** Prototype href (root-relative after expand) → CMS url. */
function fixHref(href: string | undefined): string {
  const h = (href || '').trim()
  if (!h) return ''
  if (/^(https?:|mailto:|tel:|#|\?|javascript:|\/\/)/i.test(h)) return h
  const m = h.match(/^([^#?]*)([#?].*)?$/)!
  let p = m[1].replace(/^\.?\//, '')
  const tail = m[2] || ''
  if (p.startsWith('assets/')) return '/ox-assets/' + p.slice(7) + tail
  if (p === 'news/article/index.html') return `/news/${NEWS_SLUG}${tail}`
  if (p === 'events/event/index.html') return `/events/${EVENT_SLUG}${tail}`
  if (p === '404.html') return '/not-found' + tail
  p = p.replace(/(^|\/)index\.html$/, '').replace(/\.html?$/, '').replace(/\/$/, '')
  return '/' + p + tail
}
const link = (a: any): B | undefined => {
  if (!a || !$(a).length) return undefined
  const l: B = { label: vis(a), url: fixHref($(a).attr('href')) || '#' }
  if ($(a).attr('target') === '_blank') l.newTab = true
  return l
}

/* ================================================================== media */
const mediaCache = new Map<string, number>()
const usedMedia = new Set<string>()
async function img(src: string | undefined, alt = ''): Promise<number | undefined> {
  if (!src) return undefined
  const rel = src.trim().split('?')[0].replace(/^\.?\//, '').replace(/^\/ox-assets\//, 'assets/')
  const file = path.join(PROTO, rel)
  if (!/^assets\/images\//.test(rel) || !fs.existsSync(file)) {
    log('  ! missing asset', src)
    return undefined
  }
  const filename = path.basename(file)
  usedMedia.add(filename)
  alt = clean(alt)
  if (mediaCache.has(filename)) {
    const id = mediaCache.get(filename)!
    if (alt) {
      const d: any = await payload.findByID({ collection: 'ox-media', id, depth: 0 })
      if (!d.alt) await payload.update({ collection: 'ox-media', id, data: { alt }, depth: 0 })
    }
    return id
  }
  const found = await payload.find({ collection: 'ox-media', where: { filename: { equals: filename } }, limit: 1, depth: 0 })
  let doc: any = found.docs[0]
  if (!doc) {
    doc = await payload.create({ collection: 'ox-media', data: { alt }, filePath: file, depth: 0 })
    if (doc.filename !== filename) log('  (media stored as', doc.filename, 'for', filename + ')')
  } else if (alt && !doc.alt) {
    await payload.update({ collection: 'ox-media', id: doc.id, data: { alt }, depth: 0 })
  }
  mediaCache.set(filename, doc.id)
  return doc.id
}
const imgOf = async (el: any) => {
  const i = $(el).is('img') ? $(el) : $(el).find('img').first()
  return i.length ? img(i.attr('src'), i.attr('alt') || '') : undefined
}

/* ================================================================== rich text (Lexical) */
const PROSE_TAGS = new Set(['p', 'h2', 'h3', 'h4', 'h5', 'ul', 'ol', 'blockquote', 'hr', 'figure', 'img'])
type Marker = { kind: 'lead' | 'breakout'; text: string } | { kind: 'img'; id: number; align: string; caption: string }

/** Prose HTML → Lexical JSON (oxEditor): p.lead / p.breakout → oxLead / oxBreakout blocks, img → upload nodes. */
async function lexical(html: string, inline = false): Promise<any | undefined> {
  const d = cheerio.load(`<body>${html}</body>`)
  const body = d('body')
  const markers: Marker[] = []
  const mark = (m: Marker) => `<p>OXMARK${markers.push(m) - 1}OXMARK</p>`
  body.find('svg,script,style,.u-sr-only').remove()
  for (const el of body.find('p.lead, p.breakout').toArray()) {
    d(el).replaceWith(mark({ kind: d(el).hasClass('lead') ? 'lead' : 'breakout', text: clean(d(el).text()) }))
  }
  for (const el of body.find('figure').toArray()) {
    const i = d(el).find('img').first()
    if (!i.length) continue
    const id = await img(i.attr('src'), i.attr('alt') || '')
    d(el).replaceWith(id ? mark({ kind: 'img', id, align: 'none', caption: clean(d(el).find('figcaption').text()) }) : '')
  }
  for (const el of body.find('img').toArray()) {
    const id = await img(d(el).attr('src'), d(el).attr('alt') || '')
    const align = d(el).hasClass('align-right') ? 'right' : d(el).hasClass('align-left') ? 'left' : 'none'
    d(el).replaceWith(id ? mark({ kind: 'img', id, align, caption: '' }) : '')
  }
  body.find('a').each((_, a) => {
    const href = fixHref(d(a).attr('href'))
    const target = d(a).attr('target')
    for (const k of Object.keys((a as Element).attribs)) delete (a as Element).attribs[k]
    ;(a as Element).attribs.href = href || '#'
    if (target === '_blank') (a as Element).attribs.target = '_blank'
  })
  body.find('*').each((_, e: any) => {
    if (e.tagName !== 'a') for (const k of Object.keys(e.attribs || {})) delete e.attribs[k]
  })
  body.find('mark,time,span,small').each((_, e) => {
    d(e).replaceWith(d(e).html() || '')
  })
  const out = body.html() || ''
  if (!clean(d(`<div>${out}</div>`).text()) && !markers.length) return undefined
  const state: any = convertHTMLToLexical({ editorConfig: inline ? inlineCfg : fullCfg, html: out, JSDOM: JSDOM as any })
  const walk = (nodes: any[]): any[] =>
    nodes.map((n) => {
      if (n.type === 'paragraph' && n.children?.length === 1 && /^OXMARK\d+OXMARK$/.test(n.children[0].text || '')) {
        const m = markers[Number(n.children[0].text.slice(6, -6))]
        if (m.kind === 'img')
          return { type: 'upload', version: 3, format: '', id: nid(), relationTo: 'ox-media', value: m.id, fields: { align: m.align, caption: m.caption || undefined } }
        return { type: 'block', version: 2, format: '', fields: { id: nid(), blockName: '', blockType: m.kind === 'lead' ? 'oxLead' : 'oxBreakout', text: m.text } }
      }
      if (n.children) n.children = walk(n.children)
      return n
    })
  state.root.children = walk(state.root.children || [])
  return state.root.children.length ? state : undefined
}
const lexOf = (el: any, inline = false) => ($(el).length ? lexical($(el).html() || '', inline) : Promise.resolve(undefined))

/* ================================================================== small parsers */
function badges(dl: any): B[] | undefined {
  if (!$(dl).length) return undefined
  return $(dl)
    .children('div')
    .toArray()
    .map((d) => {
      const t = $(d).find('time').attr('datetime')
      const b: B = { label: txt($(d).find('dt')), value: txt($(d).find('dd')) }
      if (t) b.date = new Date(t.length <= 10 ? `${t}T00:00:00.000Z` : `${t}:00.000Z`).toISOString()
      return b
    })
}
const tags = (ul: any): B[] | undefined =>
  $(ul).length
    ? $(ul)
        .find('.c-tag')
        .toArray()
        .map((t) => ({ label: txt(t), ...($(t).is('a') ? { url: fixHref($(t).attr('href')) || '#' } : {}) }))
    : undefined
function meta(ul: any): B[] | undefined {
  if (!$(ul).length) return undefined
  return $(ul)
    .children('li')
    .toArray()
    .map((li) => {
      const a = $(li).find('a').first()
      const r: B = { icon: iconOf(li), text: vis(li) }
      if (a.length) r.url = fixHref(a.attr('href'))
      const t = $(li).find('time').attr('datetime')
      if (t) r.datetime = t
      const sr = clean($(li).find('.u-sr-only').text())
      if (sr) r.label = sr
      return r
    })
}
function buttons(group: any): B[] {
  return $(group)
    .find('a.c-btn')
    .toArray()
    .map((a) => ({ ...link(a), style: cls(a, 'c-btn--secondary') ? 'secondary' : 'primary', icon: iconOf(a) }))
}
function sectionHead(el: any): B {
  const h: B = { title: txt($(el).find('.c-section-head__title, h2').first()) }
  const intro = $(el).find('.c-section-head__intro')
  if (intro.length) h.intro = txt(intro)
  if (cls(el, 'c-section-head--stretch')) h.stretch = true
  const a = $(el).find('a.c-btn').first()
  if (a.length) h.link = link(a)
  return h
}
function filters(form: any): B {
  const f: B = { enabled: true, ariaLabel: $(form).attr('aria-label') || 'Filter results' }
  const q = $(form).find('.c-filters__search input').first()
  f.keywordParam = q.attr('name') || 'q'
  f.keywordLabel = txt($(form).find('.c-filters__search label'))
  f.keywordPlaceholder = q.attr('placeholder') || ''
  f.submitLabel = vis($(form).find('.c-filters__search button'))
  f.dropdowns = $(form)
    .find('.c-dropdown')
    .toArray()
    .map((dd) => {
      const trig = $(dd).find('.c-dropdown__trigger').clone()
      trig.find('.c-dropdown__count, svg').remove()
      const label = clean(trig.text())
      const legend = txt($(dd).find('legend'))
      const opts = $(dd).find('input[type=checkbox]').toArray()
      return {
        label,
        ...(legend && legend !== label ? { legend } : {}),
        param: $(opts[0]).attr('name') || label.toLowerCase(),
        options: opts.map((i) => ({ label: clean($(i).parent().text()), value: $(i).attr('value') || '', checked: $(i).is('[checked]') })),
      }
    })
  const sort = $(form).find('select.c-select')
  if (sort.length) {
    f.sortParam = sort.attr('name') || 'sort'
    f.sortLabel = txt($(form).find(`label[for="${sort.attr('id')}"]`)) || 'Sort by'
    const vals: Record<string, string> = {
      'Most recent': 'newest', 'Newest first': 'newest', 'Oldest first': 'oldest', 'Most read': 'popular', 'Most viewed': 'popular',
      'Soonest first': 'soonest', 'Latest first': 'latest', 'A–Z': 'az', 'Z–A': 'za', 'Application deadline': 'deadline',
    }
    f.sortOptions = sort.find('option').toArray().map((o) => ({ label: txt(o), value: $(o).attr('value') || vals[txt(o)] || txt(o).toLowerCase() }))
  } else f.sortOptions = []
  const count = $(form).find('.c-filters__count')
  f.countText = count.length ? txt(count).replace(/^[\d,]+/, '{count}') : ''
  const clear = $(form).find('.c-filters__clear')
  if (clear.length) f.clearLabel = txt(clear)
  return f
}
function pager(nav: any): B {
  const nums = $(nav).find('.c-pagination__item--num').length
  const sum = txt($(nav).find('.c-pagination__summary'))
  const m = sum.match(/(\d+)\s*–\s*(\d+)/)
  return {
    enabled: true,
    ariaLabel: $(nav).attr('aria-label') || 'Pagination',
    prevLabel: txt($(nav).find('.c-pagination__link').first()) || 'Previous',
    nextLabel: txt($(nav).find('.c-pagination__link').last()) || 'Next',
    summary: sum ? sum.replace(/\d+\s*–\s*\d+/, '{from}–{to}').replace(/(of (?:about )?)[\d,]+/, '$1{total}') : '',
    ...(m ? { pageSize: Number(m[2]) - Number(m[1]) + 1 } : {}),
    _nums: nums,
  }
}
const stripPrivate = (o: B) => {
  delete o._nums
  return o
}

/* ================================================================== block context */
type Ctx = { slug: string; unmapped: string[]; nested: boolean }
const describe = (el: any) => `${(el as Element).tagName}${$(el).attr('class') ? '.' + $(el).attr('class')!.trim().split(/\s+/).join('.') : ''}${$(el).attr('id') ? '#' + $(el).attr('id') : ''}`
const sec = (o: B = {}): B => ({ band: 'page', theme: 'auto', padding: 'md', flushTop: false, hideOn: 'none', reveal: true, ...o })
const hideOnOf = (el: any) =>
  cls(el, 'u-hide-lg-up') ? 'desktop' : cls(el, 'u-hide-md-down') ? 'tablet' : cls(el, 'u-hide-sm-down') ? 'mobile' : 'none'

/* ------------------------------------------------------------------ heroes */
async function oxHero(el: any): Promise<B> {
  const c = $(el).find('.c-hero__content')
  const b: B = {
    blockType: 'oxHero',
    source: 'manual',
    image: await imgOf($(el).find('.c-hero__media')),
    srTitle: txt(c.find('h1.u-sr-only')),
    badges: badges(c.find('dl.c-badge')),
    title: txt(c.find('.c-hero__title')),
    text: txt(c.find('.c-hero__text')),
    button: link(c.find('a.c-btn').first()),
    sec: sec({ band: 'navy', reveal: c.is('[data-reveal]') }),
  }
  const after = $(el).find('.c-hero__after')
  if (after.length) {
    const band = after.find('.c-search-band')
    if (band.length) {
      b.showSearch = true
      b.search = searchBandFields(band)
    }
    b.tiles = await tileItems(after.find('.c-tiles'))
  }
  return b
}
function searchBandFields(band: any): B {
  const form = $(band).find('form')
  const radios = form.find('.c-radio').toArray()
  const q = form.find('input[type=search]')
  return {
    title: txt($(band).find('.c-search-band__title')),
    action: fixHref(form.attr('action')),
    formLabel: form.attr('aria-label') || '',
    idPrefix: (q.attr('id') || 'course-search-q').replace(/-search-q$/, ''),
    radioLegend: txt(form.find('legend')),
    radioName: radios.length ? $(radios[0]).find('input').attr('name') : 'type',
    radios: radios.map((r) => ({ label: txt($(r).find('label')), value: $(r).find('input').attr('value'), checked: $(r).find('input').is('[checked]') })),
    inputName: q.attr('name') || 'q',
    inputLabel: txt(form.find(`label[for="${q.attr('id')}"]`)),
    placeholder: q.attr('placeholder') || '',
    buttonLabel: vis(form.find('button[type=submit]')),
  }
}
async function tileItems(tiles: any): Promise<B[]> {
  const out: B[] = []
  for (const t of $(tiles).find('.c-tile').toArray()) {
    const a = $(t).find('a.c-tile__link')
    out.push({ image: await imgOf($(t).find('.c-tile__media')), title: txt($(t).find('.c-tile__title')), url: fixHref(a.attr('href')) || '#' })
  }
  return out
}
async function oxPageHero(el: any): Promise<B> {
  const head = $(el).find('.c-page-hero__head')
  const metaEl = head.find('.c-page-hero__meta')
  const b: B = {
    blockType: 'oxPageHero',
    variant: cls(el, 'c-page-hero--stacked') ? 'stacked' : 'default',
    title: txt(head.find('.c-page-hero__title')),
    intro: await lexOf(head.find('.c-page-hero__intro'), true),
    sec: sec({ band: 'navy', reveal: false }),
  }
  const figure = $(el).find('.c-page-hero__media')
  if (figure.length) {
    b.image = await imgOf(figure)
    const cap = figure.find('figcaption')
    if (cap.length) b.caption = txt(cap)
  }
  if (metaEl.length) {
    b.badges = badges(metaEl.find('dl.c-badge'))
    b.meta = meta(metaEl.find('ul.c-meta'))
    const by = metaEl.find('.c-byline')
    if (by.length) b.byline = { image: await imgOf(by), name: txt(by.find('.c-byline__name')), role: txt(by.find('.c-byline__role')) }
    const tl = metaEl.find('ul.c-tags')
    b.tags = tags(tl)
    if (tl.attr('aria-label')) b.tagsLabel = tl.attr('aria-label')
  }
  const form = head.find('form.p-search-form')
  if (form.length) {
    const q = form.find('input')
    b.searchForm = {
      enabled: true,
      action: fixHref(form.attr('action')),
      param: q.attr('name') || 'q',
      label: txt(form.find('label')),
      placeholder: q.attr('placeholder') || '',
      buttonLabel: vis(form.find('button')),
    }
  }
  const code = head.find('.c-error-page__code')
  if (code.length) {
    b.errorCode = vis(code)
    b.errorLabel = clean(code.find('.u-sr-only').text()) || 'Error'
  }
  return b
}
async function oxSplitHero(el: any): Promise<B> {
  return {
    blockType: 'oxSplitHero',
    title: txt($(el).find('.p-split-hero__title')),
    intro: await lexOf($(el).find('.p-split-hero__intro'), true),
    buttons: buttons($(el).find('.c-btn-group')),
    image: await imgOf($(el).find('.p-split-hero__figure')),
    sec: sec({ band: 'navy', reveal: false }),
  }
}

/* ------------------------------------------------------------------ list / content components */
async function cardItems(grid: any, headingCheck = true): Promise<B[]> {
  const out: B[] = []
  for (const c of $(grid).find('.c-card').toArray()) {
    const a = $(c).find('a.c-card__link').first()
    const it: B = {
      image: await imgOf($(c).find('.c-card__media')),
      title: txt($(c).find('.c-card__title')),
      url: fixHref(a.attr('href')) || '',
    }
    const k = $(c).find('.c-card__meta')
    if (k.length) it.kicker = txt(k)
    const t = $(c).find('.c-card__text')
    if (t.length) it.text = txt(t)
    const r = $(c).find('.c-card__role')
    if (r.length) it.role = txt(r)
    it.badges = badges($(c).find('dl.c-badge'))
    it.tags = tags($(c).find('ul.c-tags'))
    it.meta = meta($(c).find('ul.c-meta'))
    if ($(c).find('.c-card__play').length) it.play = true
    out.push(it)
  }
  void headingCheck
  return out
}
async function oxCardGrid(grid: any): Promise<B> {
  const col = cls(grid, 'c-card-grid--3') ? '3' : cls(grid, 'c-card-grid--2') ? '2' : '4'
  return {
    blockType: 'oxCardGrid',
    source: 'manual',
    columns: col,
    variant: $(grid).find('.c-card--person').length ? 'person' : 'default',
    tight: cls(grid, 'c-card-grid--tight'),
    rules: $(grid).children('hr.c-card-grid__rule').length > 0,
    items: await cardItems(grid),
  }
}
async function oxFeature(el: any): Promise<B> {
  return {
    blockType: 'oxFeature',
    theme: $(el).attr('data-theme') === 'light' ? 'light' : 'dark',
    reverse: cls(el, 'c-feature--reverse'),
    image: await imgOf($(el).find('.c-feature__media')),
    title: txt($(el).find('.c-feature__title')),
    body: await lexOf($(el).find('.c-feature__body > .c-prose')),
    contact: meta($(el).find('ul.c-profile__contact')),
    cta: link($(el).find('a.c-feature__cta')),
  }
}
function oxCtaBand(el: any): B {
  return {
    blockType: 'oxCtaBand',
    theme: $(el).attr('data-theme') === 'light' ? 'light' : 'dark',
    title: txt($(el).find('.c-cta-band__title')),
    text: txt($(el).find('.c-cta-band__body > p')),
    button: link($(el).find('.c-cta-band__body a.c-btn')),
  }
}
function oxLinkGrid(el: any): B {
  return {
    blockType: 'oxLinkGrid',
    title: txt($(el).find('.c-link-grid__title')),
    links: $(el)
      .find('a.c-link-grid__link')
      .toArray()
      .map((a) => ({ ...link(a), icon: iconOf(a) })),
  }
}
async function oxCarousel(el: any): Promise<B> {
  const items: B[] = []
  for (const s of $(el).find('.c-carousel__slide').toArray()) {
    const a = $(s).find('a').first()
    items.push({ image: await imgOf(s), kicker: txt($(s).find('.c-carousel__date')), title: txt($(s).find('h3')), url: fixHref(a.attr('href')) })
  }
  return {
    blockType: 'oxCarousel',
    source: 'manual',
    autoplay: Number($(el).attr('data-carousel-autoplay') || 0),
    prevLabel: $(el).find('[data-carousel-prev]').attr('aria-label'),
    nextLabel: $(el).find('[data-carousel-next]').attr('aria-label'),
    items,
  }
}
const oxStats = (el: any): B => ({
  blockType: 'oxStats',
  items: $(el)
    .find('.c-stat')
    .toArray()
    .map((s) => ({ value: txt($(s).find('.c-stat__value')), label: txt($(s).find('.c-stat__label')) })),
})
async function oxTextSplit(el: any): Promise<B> {
  const prose = $(el).find('.c-prose').first().clone()
  const group = prose.find('.c-btn-group')
  const btns = buttons(group)
  group.remove()
  return { blockType: 'oxTextSplit', title: txt($(el).find('.c-text-split__title')), body: await lexical(prose.html() || ''), buttons: btns }
}
async function accordionItems(acc: any): Promise<B[]> {
  const out: B[] = []
  for (const it of $(acc).find('.c-accordion__item').toArray()) {
    const trig = $(it).find('.c-accordion__trigger')
    out.push({ heading: txt(trig), openByDefault: trig.attr('aria-expanded') === 'true', content: await lexOf($(it).find('.c-accordion__content')) })
  }
  return out
}
async function oxAccordion(el: any): Promise<B> {
  if (cls(el, 'c-accordion-block')) {
    const intro = $(el).find('.c-accordion-block__intro')
    const acc = $(el).find('.c-accordion').first()
    return {
      blockType: 'oxAccordion',
      variant: 'block',
      itemLevel: (acc.find('.c-accordion__heading').first().prop('tagName') || 'H3').toLowerCase(),
      title: txt(intro.children('h2')),
      showExpandAll: intro.find('.c-toggle').length > 0,
      intro: await lexOf(intro.find('.c-prose')),
      items: await accordionItems(acc),
    }
  }
  return {
    blockType: 'oxAccordion',
    variant: 'plain',
    itemLevel: ($(el).find('.c-accordion__heading').first().prop('tagName') || 'H3').toLowerCase(),
    showExpandAll: false,
    items: await accordionItems(el),
  }
}
async function oxNewsList(el: any): Promise<B> {
  const items: B[] = []
  let level = 'h3'
  for (const it of $(el).find('.c-news-item').toArray()) {
    const h = $(it).find('.c-news-item__title')
    level = (h.prop('tagName') || 'H3').toLowerCase()
    const t = $(it).find('.c-news-item__text')
    items.push({
      image: await imgOf($(it).children('img')),
      badges: badges($(it).find('dl.c-badge')),
      title: txt(h),
      url: fixHref(h.find('a').attr('href')),
      ...(t.length ? { text: txt(t) } : {}),
      tags: tags($(it).find('ul.c-tags')),
    })
  }
  return { blockType: 'oxNewsList', source: 'manual', showImages: $(el).find('.c-news-item__img').length > 0, titleLevel: level, items }
}
async function oxEventList(el: any): Promise<B> {
  const items: B[] = []
  for (const ev of $(el).find('.c-event').toArray()) {
    const h = $(ev).find('.c-event__title')
    const t = $(ev).find('.c-event__text')
    const m = $(ev).find('ul.c-meta')
    items.push({
      day: txt($(ev).find('.c-event__day')),
      month: txt($(ev).find('.c-event__month')),
      inlineMeta: m.hasClass('c-meta--inline'),
      title: txt(h),
      url: fixHref(h.find('a').attr('href')),
      meta: meta(m),
      ...(t.length ? { text: txt(t) } : {}),
      tags: tags($(ev).find('ul.c-tags')),
      image: await imgOf($(ev).find('.c-event__media')),
    })
  }
  return { blockType: 'oxEventList', source: 'manual', showImages: true, items }
}
function oxContactCards(el: any): B {
  const contact = $(el).find('.p-contact-card').length > 0
  return {
    blockType: 'oxContactCards',
    variant: contact ? 'contact' : 'feature',
    columns: cls(el, 'p-grid-4') ? '4' : '3',
    items: $(el)
      .children('.p-panel')
      .toArray()
      .map((p) => {
        const v = $(p).find('.p-contact-card__value')
        const it: B = { icon: iconOf($(p).find('.p-icon-badge')), title: txt($(p).find('h3')) }
        if (v.length) {
          const c = v.clone()
          c.find('br').replaceWith('\n')
          it.value = c.text().split('\n').map(clean).filter(Boolean).join('\n')
          const a = v.find('a')
          if (a.length) it.valueUrl = a.attr('href')
          if (v.is('address')) it.address = true
        }
        it.text = txt($(p).find('.p-contact-card__text, .p-feature-item__text'))
        return it
      }),
  }
}
function oxQuote(el: any): B {
  return {
    blockType: 'oxQuote',
    variant: cls(el, 'c-quote--feature') ? 'feature' : 'inline',
    theme: $(el).attr('data-theme') === 'light' ? 'light' : 'dark',
    quote: $(el).find('blockquote p').toArray().map(txt).join('\n\n'),
    cite: txt($(el).find('.c-quote__cite')),
  }
}
function oxTable(wrap: any): B {
  const t = $(wrap).is('table') ? $(wrap) : $(wrap).find('table')
  const cell = (c: any) => {
    const a = $(c).find('a')
    return { text: txt(c), ...(a.length ? { url: fixHref(a.attr('href')) } : {}) }
  }
  return {
    blockType: 'oxTable',
    caption: txt(t.find('caption')),
    rowHeaders: t.find('tbody th[scope=row]').length > 0,
    columns: t.find('thead th').toArray().map((th) => ({ text: txt(th) })),
    rows: t.find('tbody tr').toArray().map((tr) => ({ cells: $(tr).children('th,td').toArray().map(cell) })),
  }
}
function oxNotice(el: any): B {
  const variant = cls(el, 'c-notice--warning') ? 'warning' : cls(el, 'c-notice--error') ? 'error' : cls(el, 'p-form-success') ? 'success' : 'info'
  const h = $(el).children('h3')
  return { blockType: 'oxNotice', variant, ...(h.length ? { title: txt(h) } : {}), text: $(el).children('p').toArray().map(txt).join('\n\n') }
}
function oxHeading(el: any): B {
  const tag = ((el as Element).tagName || 'h2').toLowerCase()
  return {
    blockType: 'oxHeading',
    text: txt(el),
    level: ['h2', 'h3', 'h4'].includes(tag) ? tag : 'h2',
    size: cls(el, 'h5') ? 'h5' : cls(el, 'h4') ? 'h4' : 'auto',
    spaceAbove: cls(el, 'u-mt-xl') ? 'xl' : cls(el, 'u-mt-lg') ? 'lg' : 'none',
  }
}
function linkListItems(ul: any): B[] {
  return $(ul)
    .children('li')
    .toArray()
    .map((li) => {
      const a = $(li).children('a').first()
      const ul2 = a.find('.u-ul').first()
      const it: B = { label: '', url: fixHref(a.attr('href')) || '#', icon: iconOf(a) || 'chevron-right' }
      if (a.attr('target') === '_blank') it.newTab = true
      if (a.is('[download]')) it.download = true
      const innerEm = ul2.find('em')
      if (innerEm.length) {
        it.emInside = true
        it.em = txt(innerEm)
        const c = ul2.clone()
        c.find('em').remove()
        it.label = clean(c.text()).replace(/\s*\.$/, '')
      } else it.label = txt(ul2.length ? ul2 : a)
      const outer = ul2.parent()
      if (outer.length && !outer.is('a')) {
        const rest = outer.clone()
        rest.children('.u-ul').remove()
        const em = rest.children('em')
        if (em.length && !it.em) {
          it.em = txt(em)
          em.remove()
        }
        const suffix = clean(rest.text())
        if (suffix) it.suffix = innerEm.length ? `. ${suffix}` : suffix
      }
      return it
    })
}
function oxLinkList(ul: any, title?: string, titleStyle = 'h2'): B {
  const style = cls(ul, 'c-link-list--rules') ? 'rules' : $(ul).find('a.c-text-link').length ? 'textLinks' : 'plain'
  return { blockType: 'oxLinkList', ...(title ? { title, titleStyle } : {}), style, items: linkListItems(ul) }
}
async function oxGallery(el: any): Promise<B> {
  const items: B[] = []
  let group = 'gallery'
  for (const a of $(el).find('a.c-gallery__item').toArray()) {
    group = $(a).attr('data-lightbox') || group
    items.push({
      image: await imgOf(a),
      large: await img($(a).attr('href'), ''),
      caption: $(a).attr('data-caption') || '',
      wide: cls(a, 'c-gallery__item--wide'),
    })
  }
  return { blockType: 'oxGallery', group, items }
}
async function oxProfile(el: any): Promise<B> {
  const body = $(el).children('div').first()
  const name = body.find('.c-profile__name')
  return {
    blockType: 'oxProfile',
    image: await imgOf($(el).children('img')),
    name: txt(name),
    nameLevel: (name.prop('tagName') || 'H1').toLowerCase() === 'h2' ? 'h2' : 'h1',
    role: txt(body.find('.c-profile__role')),
    tags: tags(body.find('ul.c-tags')),
    contact: meta(body.find('ul.c-profile__contact')),
    bio: await lexOf(body.find('.c-prose')),
    buttons: buttons(body.find('.c-btn-group')),
  }
}
function oxAzIndex(el: any): B {
  return {
    blockType: 'oxAzIndex',
    sticky: cls(el, 'c-az--sticky'),
    navLabel: $(el).find('.c-az__nav').attr('aria-label') || 'Jump to letter',
    backLabel: txt($(el).find('.c-az__back').first()),
    groups: $(el)
      .find('.c-az__group')
      .toArray()
      .map((g) => ({ letter: txt($(g).find('.c-az__heading')), links: $(g).find('.c-az__list a').toArray().map((a) => link(a)) })),
  }
}
function oxKeyFacts(el: any, srTitle?: string): B {
  return {
    blockType: 'oxKeyFacts',
    srTitle: srTitle || 'Key facts',
    items: $(el)
      .children('div')
      .toArray()
      .map((d) => {
        const dd = $(d).find('dd').clone()
        const note = clean(dd.find('small').text())
        dd.find('small').remove()
        return { icon: iconOf($(d).find('dt')), label: txt($(d).find('dt')), value: clean(dd.text()), ...(note ? { note } : {}) }
      }),
  }
}
function oxShare(el: any): B {
  return {
    blockType: 'oxShare',
    title: txt($(el).find('.c-share__title')),
    rule: cls(el, 'c-share--rule'),
    items: shareItems($(el).find('.c-share__list')),
  }
}
const shareItems = (ul: any): B[] =>
  $(ul)
    .find('a')
    .toArray()
    .map((a) => ({ icon: iconOf(a), label: $(a).attr('aria-label') || '', url: fixHref($(a).attr('href')) || '#' }))
function oxSidenav(nav: any, toc?: any): B {
  const titleEl = $(nav).find('.c-sidenav__title')
  const titleA = titleEl.find('a')
  const toggle = $(nav).find('.c-sidenav__toggle')
  const b: B = {
    blockType: 'oxSidenav',
    sectionTitle: txt(titleEl),
    sectionUrl: titleA.length ? fixHref(titleA.attr('href')) : '',
    mobileToggle: vis(toggle),
    navItems: $(nav)
      .find('.c-sidenav__list')
      .first()
      .children('li')
      .toArray()
      .map((li) => {
        const a = $(li).children('a').first()
        return {
          label: txt(a),
          url: fixHref(a.attr('href')) || '#',
          isCurrent: a.attr('aria-current') === 'page',
          subItems: $(li)
            .find('.c-sidenav__sub a')
            .toArray()
            .map((s) => ({ label: txt(s), url: fixHref($(s).attr('href')) || '#', isCurrent: $(s).attr('aria-current') === 'page' })),
        }
      }),
    showToc: false,
  }
  if (toc && $(toc).length) {
    b.showToc = true
    b.tocTitle = txt($(toc).find('.c-toc__title'))
    b.tocItems = $(toc).find('a').toArray().map((a) => ({ label: txt(a), url: $(a).attr('href') || '#' }))
  }
  return b
}
async function oxMapOf(fig: any): Promise<B> {
  const m = $(fig).find('.c-map, .p-map').first()
  const cap = $(fig).find('figcaption')
  const a = cap.find('a.c-text-link')
  const capText = cap.clone()
  capText.find('a, svg').remove()
  return {
    blockType: 'oxMap',
    image: await imgOf(m),
    style: m.hasClass('p-map') ? 'contact' : 'event',
    showPin: m.find('.c-map__pin, .p-map__pin').length > 0,
    caption: clean(capText.text()),
    ...(a.length ? { link: { ...link(a), icon: iconOf(a) } } : {}),
  }
}
async function oxVideoOf(fig: any, side?: any): Promise<B> {
  const v = $(fig).find('.c-video').first()
  const cap = $(fig).find('figcaption')
  const a = cap.find('a')
  const capText = cap.clone()
  capText.find('a, svg').remove()
  const b: B = {
    blockType: 'oxVideo',
    poster: await imgOf(v),
    sourceType: 'embed',
    playLabel: v.find('.c-video__play').attr('aria-label') || 'Play video',
    caption: clean(capText.text()),
    ...(a.length ? { transcript: link(a) } : {}),
    layout: 'full',
  }
  if (side && $(side).length) {
    b.layout = 'withText'
    b.sideTitle = txt($(side).find('h3'))
    b.sideBody = await lexOf($(side).find('.c-prose'))
    b.sideTags = tags($(side).find('ul.c-tags'))
  }
  return b
}

/* ------------------------------------------------------------------ panels / forms */
function panelLinks(ul: any): B {
  return {
    linksStyle: $(ul).find('a.c-text-link').length && !cls(ul, 'c-link-list--rules') ? 'textLinks' : 'rules',
    links: $(ul)
      .find('a')
      .toArray()
      .map((a) => ({ label: txt($(a).find('.u-ul').length ? $(a).find('.u-ul') : a), url: fixHref($(a).attr('href')) || '#', icon: iconOf(a), ...($(a).is('[download]') ? { download: true } : {}), ...($(a).attr('target') === '_blank' ? { newTab: true } : {}) })),
  }
}
function panelSection(el: any): B {
  const s: B = {}
  const h = $(el).children('h2, h3').first()
  if (h.length) {
    s.heading = txt(h)
    s.level = (h.prop('tagName') || 'H2').toLowerCase()
  }
  s.hideOn = hideOnOf(el)
  const lists = $(el).is('ul') ? [el] : $(el).children('ul').toArray()
  for (const ul of lists) {
    if (cls(ul, 'c-meta')) s.meta = meta(ul)
    else if (cls(ul, 'c-link-list')) Object.assign(s, panelLinks(ul))
    else if (cls(ul, 'c-tags')) s.tags = tags(ul)
    else if (cls(ul, 'c-share__list')) s.share = shareItems(ul)
  }
  return s
}
function oxPanel(el: any, ctx: Ctx): B {
  const isInfo = cls(el, 'c-info-panel')
  const b: B = {
    blockType: 'oxPanel',
    style: isInfo ? 'info' : cls(el, 'p-panel--rule') ? 'panelRule' : 'panel',
    sticky: cls(el, 'c-info-panel--sticky') || cls(el, 'p-sticky'),
    sections: [],
  }
  let sawContent = false
  for (const ch of $(el).children().toArray()) {
    if ($(ch).is('h2.c-info-panel__title, h2.p-panel__title')) b.title = txt(ch)
    else if ($(ch).is('dl')) {
      b.facts = $(ch)
        .children('div')
        .toArray()
        .map((d) => {
          const t = $(d).find('time').attr('datetime')
          return { icon: iconOf(d), label: txt($(d).find('dt')), value: txt($(d).find('dd')), ...(t ? { datetime: t } : {}) }
        })
    } else if ($(ch).is('a.c-btn')) {
      b.button = { ...link(ch), icon: iconOf(ch) }
      b.buttonStyle = cls(ch, 'c-btn--secondary') ? 'secondary' : 'block'
      b.buttonPosition = sawContent ? 'end' : 'afterFacts'
    } else if ($(ch).is('div, ul')) {
      b.sections.push(panelSection(ch))
      sawContent = true
    } else ctx.unmapped.push(`panel child ${describe(ch)}`)
  }
  return b
}
async function oxContactForm(panel: any, ctx: Ctx): Promise<B> {
  const form = $(panel).find('form.c-form')
  const note = $(panel).find('.p-form-note').clone()
  note.find('.u-sr-only').remove()
  const fields: B[] = []
  const field = (f: any, half: boolean) => {
    const req = cls(f, 'is-required')
    const label = $(f).children('label.c-label, legend.c-label').first()
    const hint = $(f).find('.c-hint')
    const base: B = { label: txt(label), required: req, halfWidth: half }
    if (hint.length) base.hint = txt(hint)
    const radios = $(f).find('.c-radio input')
    const checks = $(f).find('.p-checks .c-check input')
    const input = $(f).find('input, select, textarea').first()
    const err = $(f).find('[data-error]').first().attr('data-error')
    if (err) base.error = err
    if (radios.length) {
      fields.push({ ...base, name: radios.first().attr('name'), fieldType: 'radio', options: radios.toArray().map((r) => ({ label: txt($(f).find(`label[for="${$(r).attr('id')}"]`)), value: $(r).attr('value') })) })
    } else if (checks.length) {
      fields.push({ ...base, name: checks.first().attr('name'), fieldType: 'checkboxes', options: checks.toArray().map((r) => ({ label: txt($(f).find(`label[for="${$(r).attr('id')}"]`)), value: $(r).attr('value'), checked: $(r).is('[checked]') })) })
    } else if ($(f).find('.c-check').length) {
      const lbl = $(f).find('.c-check__label').clone()
      const a = lbl.find('a')
      lbl.find('.u-sr-only').remove()
      const linkLabel = clean(a.text())
      a.remove()
      fields.push({ ...base, name: input.attr('name'), fieldType: 'checkbox', label: clean(lbl.text()), required: input.is('[required]'), ...(linkLabel ? { linkLabel, linkUrl: fixHref(a.attr('href')) || '#' } : {}) })
    } else if (input.is('select')) {
      const empty = input.find('option[value=""]')
      fields.push({
        ...base,
        name: input.attr('name'),
        fieldType: 'select',
        ...(empty.length ? { emptyOption: txt(empty) } : {}),
        options: input.find('option').toArray().filter((o) => $(o).attr('value') !== '').map((o) => ({ label: txt(o), value: $(o).attr('value') || txt(o) })),
      })
    } else if (input.is('textarea')) {
      fields.push({ ...base, name: input.attr('name'), fieldType: 'textarea', ...(input.attr('rows') ? { rows: Number(input.attr('rows')) } : {}), ...(input.attr('maxlength') ? { maxLength: Number(input.attr('maxlength')) } : {}) })
    } else if (input.length) {
      const type = input.attr('type') || 'text'
      fields.push({
        ...base,
        name: input.attr('name'),
        fieldType: ['email', 'tel', 'file'].includes(type) ? type : 'text',
        ...(input.attr('autocomplete') ? { autocomplete: input.attr('autocomplete') } : {}),
        ...(input.attr('placeholder') ? { placeholder: input.attr('placeholder') } : {}),
        ...(input.attr('accept') ? { accept: input.attr('accept') } : {}),
      })
    } else ctx.unmapped.push(`form field ${describe(f)}`)
  }
  let submit: any, reset: any
  for (const ch of form.children().toArray()) {
    if (cls(ch, 'c-form__row')) $(ch).children('.c-field').each((_, f) => field(f, cls(ch, 'c-form__row--2')))
    else if (cls(ch, 'c-field')) field(ch, false)
    else if (cls(ch, 'c-form__actions')) {
      submit = $(ch).find('button[type=submit]')
      reset = $(ch).find('button[type=reset]')
    } else ctx.unmapped.push(`form child ${describe(ch)}`)
  }
  const success = $(panel).find('.p-form-success')
  const succBody = success.clone()
  succBody.children('h3').remove()
  succBody.find('[data-form-restart]').closest('p').remove()
  return {
    blockType: 'oxContactForm',
    panel: cls(panel, 'p-panel'),
    panelTitle: txt($(panel).find('.p-panel__title')),
    idPrefix: (form.find('input').first().attr('id') || 'cf-x').split('-')[0],
    requiredNote: clean(note.text()),
    action: fixHref(form.attr('action')) || '#',
    method: (form.attr('method') || 'post').toLowerCase() === 'get' ? 'get' : 'post',
    fields,
    submitLabel: vis(submit),
    submitIcon: iconOf(submit),
    showReset: reset?.length > 0,
    resetLabel: reset?.length ? txt(reset) : undefined,
    errorTitle: txt($(panel).find('.p-error-summary__title')),
    successTitle: txt(success.children('h3')),
    successBody: await lexical(succBody.html() || '', true),
    successMessage: clean(succBody.text()),
    restartLabel: txt(success.find('[data-form-restart]')),
  }
}

/* ------------------------------------------------------------------ search results (search page) */
async function oxSearchResults(tabsEl: any): Promise<B> {
  const tabBtns = $(tabsEl).find('[role=tab]').toArray()
  const panels = $(tabsEl).find('.c-tabs__panel').toArray()
  const tabs: B[] = []
  const manual: B[] = []
  let summary = 'About {count} results for “{q}”'
  let pagerCfg: B | undefined
  const tokenise = (s: string) => s.replace(/^(About )?[\d,]+/, '$1{count}').replace(/“[^”]*”/, '“{q}”')
  for (let i = 0; i < tabBtns.length; i++) {
    const btn = $(tabBtns[i]).clone()
    const hasCount = btn.find('.p-tab-count').length > 0
    btn.find('.p-tab-count').remove()
    const label = clean(btn.text())
    const p = $(panels[i])
    const t: B = { label, showCount: hasCount, source: 'all', display: 'results' }
    const sumEl = p.find('.c-results-summary').first()
    if (i === 0) summary = tokenise(txt(sumEl))
    else if (sumEl.length) t.summary = tokenise(txt(sumEl))
    if (p.find('.c-news-list').length) {
      t.source = 'news'
      t.display = 'news'
      for (const it of p.find('.c-news-item').toArray()) {
        const h = $(it).find('.c-news-item__title')
        manual.push({ tab: label, type: 'News', title: txt(h), url: fixHref(h.find('a').attr('href')) || '#', text: txt($(it).find('.c-news-item__text')), image: await imgOf($(it).children('img')), badges: badges($(it).find('dl.c-badge')) })
      }
    } else if (p.find('.c-card--person').length) {
      t.source = 'pages'
      t.slugPrefix = 'people/'
      t.display = 'people'
      for (const c of p.find('.c-card').toArray()) {
        manual.push({ tab: label, type: 'Person', title: txt($(c).find('.c-card__title')), url: fixHref($(c).find('a').attr('href')) || '#', text: txt($(c).find('.c-card__role')), image: await imgOf($(c).find('.c-card__media')) })
      }
    } else {
      if (i > 0) {
        t.source = 'pages'
        t.slugPrefix = /course/i.test(label) ? 'courses/' : ''
      }
      for (const r of p.find('.c-search-result').toArray()) {
        const h = $(r).find('.c-search-result__title')
        manual.push({
          tab: label,
          type: txt($(r).find('.p-result-type')) || (t.slugPrefix === 'courses/' ? 'Course' : 'Page'),
          displayUrl: txt($(r).find('.c-search-result__url')),
          title: txt(h),
          url: fixHref(h.find('a').attr('href')) || '#',
          text: txt($(r).find('.c-search-result__text')),
        })
      }
    }
    const btnLink = p.children('p').find('a.c-btn')
    if (btnLink.length) t.footerLink = link(btnLink)
    const nav = p.find('nav.c-pagination')
    if (nav.length && !pagerCfg) pagerCfg = stripPrivate(pager(nav))
    tabs.push(t)
  }
  return {
    blockType: 'oxSearchResults',
    param: 'q',
    summary,
    tabsLabel: $(tabsEl).find('[role=tablist]').attr('aria-label') || 'Result type',
    tabs,
    displayHost: 'university-name.example',
    manual,
    pager: pagerCfg,
  }
}
async function noResultsOf(band: any, ctx: Ctx): Promise<B> {
  const p = $(band).find('.p-no-results')
  const title = txt(p.find('h2'))
  const q = (title.match(/“([^”]*)”/) || [])[1] || ''
  const nr: B = {
    title: title.replace(/“[^”]*”/, '“{q}”'),
    text: txt(p.find('.c-results-summary')),
    notice: txt(p.find('.c-notice p')),
    tips: await lexOf(p.find('.c-prose')),
    popularTitle: txt(p.find('h3')),
    popular: tags(p.find('ul.c-tags')),
    preview: true,
    previewBadge: txt($(band).find('dl.c-badge--accent dd')),
    previewQuery: q,
  }
  void ctx
  return nr
}

/* ------------------------------------------------------------------ prose splitter */
/** `.c-prose` children → oxRichText chunks (split at h2[id] → sec.anchor) + component blocks in between. */
async function proseBlocks(prose: any, ctx: Ctx): Promise<B[]> {
  const out: B[] = []
  let html = ''
  let anchor: string | undefined
  const size = cls(prose, 'c-prose--small') ? 'small' : 'base'
  const flush = async () => {
    const body = await lexical(html)
    if (body) out.push({ blockType: 'oxRichText', body, size, sec: sec({ ...(anchor ? { anchor } : {}) }) })
    html = ''
    anchor = undefined
  }
  for (const ch of $(prose).children().toArray()) {
    const e = $(ch)
    if (e.is('h2[id]')) {
      await flush()
      anchor = e.attr('id')
      html += $.html(ch)
    } else if (e.is('.c-table-wrap, table')) {
      await flush()
      out.push(oxTable(ch))
    } else if (e.is('figure.c-quote')) {
      await flush()
      out.push(oxQuote(ch))
    } else if (e.is('.c-notice')) {
      await flush()
      out.push(oxNotice(ch))
    } else if (e.is('.c-accordion')) {
      await flush()
      out.push(await oxAccordion(ch))
    } else if (e.is('figure') && e.find('.c-video').length) {
      await flush()
      out.push(await oxVideoOf(ch))
    } else if (PROSE_TAGS.has((ch as Element).tagName)) html += $.html(ch)
    else {
      await flush()
      ctx.unmapped.push(`prose child ${describe(ch)}`)
    }
  }
  await flush()
  return out
}

/* ------------------------------------------------------------------ generic component walker */
/**
 * Converts the component children of `container` into blocks. `pending` collects things that belong to the
 * next list block (section head, filters bar, A–Z filter); pagination attaches to the previous list block.
 */
async function components(container: any, ctx: Ctx, base: B = {}, state?: { head?: B }): Promise<B[]> {
  const out: B[] = []
  let head: B | undefined = state?.head
  let pendingFilters: B | undefined
  let pendingAz: B | undefined
  const kids = $(container).children().toArray()
  const push = (b: B, el?: any) => {
    if (head) {
      if (b.blockType === 'oxKeyFacts' && head.srOnly) b.srTitle = head.title
      else b.head = head
      head = undefined
    }
    if (pendingFilters) {
      if (['oxCardGrid', 'oxNewsList', 'oxEventList', 'oxTabs'].includes(b.blockType)) b.filters = pendingFilters
      else ctx.unmapped.push('filters bar without a list')
      pendingFilters = undefined
    }
    if (pendingAz) {
      if (b.blockType === 'oxCardGrid') b.azFilter = pendingAz
      pendingAz = undefined
    }
    const s: B = { ...(b.sec || {}) }
    if (el) {
      const hide = hideOnOf(el)
      if (hide !== 'none') s.hideOn = hide
      if ($(el).is('[data-reveal], [data-reveal-stagger]') === false && !ctx.nested) s.reveal = false
    }
    b.sec = sec({ ...base, ...s })
    out.push(b)
  }
  for (let i = 0; i < kids.length; i++) {
    const el = kids[i]
    const e = $(el)
    if (e.is('.c-watermark')) continue
    if (e.is('.c-section-head')) head = sectionHead(el)
    else if (e.is('h2.u-sr-only')) head = { title: txt(el), srOnly: true }
    else if (e.is('h2.u-heading, h3.u-heading')) {
      // a small heading directly followed by a link list becomes that list's title
      const next = kids[i + 1]
      if (next && $(next).is('ul.c-link-list')) {
        const ll = oxLinkList(next, txt(el), cls(el, 'h5') ? 'h3small' : 'h2')
        const more = kids[i + 2]
        if (more && $(more).is('p') && $(more).find('a.c-text-link').length) {
          ll.more = link($(more).find('a.c-text-link'))
          i++
        }
        push(ll, next)
        i++
      } else push(oxHeading(el), el)
    } else if (e.is('form.c-filters')) pendingFilters = filters(el)
    else if (e.is('.p-az-filter')) {
      const letters = e.find('a.c-az__letter').toArray().map(txt).join('')
      pendingAz = { enabled: true, label: txt(e.find('.p-az-filter__label')), param: 'letter', letters }
    } else if (e.is('nav.c-pagination')) {
      const last = out[out.length - 1]
      if (last && ['oxCardGrid', 'oxNewsList', 'oxEventList', 'oxGallery', 'oxSearchResults'].includes(last.blockType)) last.pager = stripPrivate(pager(el))
      else ctx.unmapped.push('pagination without a list')
    } else if (e.is('.c-card-grid')) push(await oxCardGrid(el), el)
    else if (e.is('.c-feature')) push(await oxFeature(el), el)
    else if (e.is('.c-cta-band')) push(oxCtaBand(el), el)
    else if (e.is('.c-link-grid')) push(oxLinkGrid(el), el)
    else if (e.is('.c-carousel')) push(await oxCarousel(el), el)
    else if (e.is('.c-tiles')) push({ blockType: 'oxTiles', items: await tileItems(el) }, el)
    else if (e.is('.c-stats')) push(oxStats(el), el)
    else if (e.is('.c-text-split')) push(await oxTextSplit(el), el)
    else if (e.is('.c-accordion-block, .c-accordion')) push(await oxAccordion(el), el)
    else if (e.is('.c-news-list')) push(await oxNewsList(el), el)
    else if (e.is('.c-event-list')) push(await oxEventList(el), el)
    else if (e.is('.c-search-band')) push({ blockType: 'oxSearchBand', ...searchBandFields(el) }, el)
    else if (e.is('.p-grid-3, .p-grid-4')) push(oxContactCards(el), el)
    else if (e.is('figure.c-quote')) push(oxQuote(el), el)
    else if (e.is('.c-profile')) push(await oxProfile(el), el)
    else if (e.is('.c-az')) push(oxAzIndex(el), el)
    else if (e.is('dl.p-keyfacts')) push(oxKeyFacts(el), el)
    else if (e.is('.c-gallery')) push(await oxGallery(el), el)
    else if (e.is('.c-share')) push(oxShare(el), el)
    else if (e.is('.c-table-wrap')) push(oxTable(el), el)
    else if (e.is('.c-notice')) push(oxNotice(el), el)
    else if (e.is('ul.c-link-list')) push(oxLinkList(el), el)
    else if (e.is('nav.c-sidenav')) {
      const next = kids[i + 1]
      const toc = next && $(next).is('nav.c-toc') ? next : undefined
      if (toc) i++
      push(oxSidenav(el, toc), el)
    } else if (e.is('.c-prose')) for (const b of await proseBlocks(el, ctx)) push(b, el)
    else if (e.is('.c-info-panel')) push(oxPanel(el, ctx), el)
    else if (e.is('.p-panel')) push(e.find('form.c-form').length ? await oxContactForm(el, ctx) : oxPanel(el, ctx), el)
    else if (e.is('figure') && e.find('.c-map, .p-map').length) push(await oxMapOf(el), el)
    else if (e.is('figure') && e.find('.c-video').length) push(await oxVideoOf(el), el)
    else if (e.is('figure') && e.find('img').length)
      push({ blockType: 'oxFigure', image: await imgOf(el), caption: txt(e.find('figcaption')), captionStyle: e.find('figcaption.c-figure-caption').length ? 'bar' : 'plain' }, el)
    else if (e.is('.c-tabs')) {
      if (e.find('.c-search-results').length) push(await oxSearchResults(el), el)
      else push(await oxTabs(el, ctx), el)
    } else if (e.is('.l-sidebar') || (e.is('.l-grid') && e.children('aside').length)) push(await oxColumns(el, ctx), el)
    else if (e.is('.l-grid') && e.find('.c-video').length) push(await oxVideoOf(e.find('figure').first(), e.children('div').last()), el)
    else if (e.is('.l-container, div.u-mt-xl, div.l-stack') && !e.attr('class')?.includes('c-')) {
      const st: { head?: B } = { head }
      const inner = await components(el, ctx, { ...(e.attr('id') ? { anchor: e.attr('id') } : {}) }, st)
      head = st.head
      for (const b of inner) {
        b.sec = { ...b.sec, ...base, ...(b.sec?.anchor ? { anchor: b.sec.anchor } : {}) }
        out.push(b)
      }
    } else if (txt(el)) ctx.unmapped.push(describe(el))
  }
  if (state) state.head = head
  else if (head) ctx.unmapped.push(`section head "${head.title}" without a following block`)
  return out
}

async function oxTabs(el: any, ctx: Ctx): Promise<B> {
  const nctx = { ...ctx, nested: true }
  const btns = $(el).find('[role=tab]').toArray()
  const panels = $(el).children('.c-tabs__panel').toArray()
  const items: B[] = []
  for (let i = 0; i < btns.length; i++) {
    const blocks = await components(panels[i], nctx)
    const it: B = { label: txt(btns[i]), icon: iconOf(btns[i]) }
    if (blocks[0]?.blockType === 'oxRichText' && !blocks[0].sec?.anchor && blocks[0].size === 'base') it.content = blocks.shift()!.body
    it.blocks = blocks
    items.push(it)
  }
  return { blockType: 'oxTabs', ariaLabel: $(el).find('[role=tablist]').attr('aria-label') || 'Tab navigation', items }
}
async function oxColumns(el: any, ctx: Ctx): Promise<B> {
  const nctx = { ...ctx, nested: true }
  const aside = $(el).children('aside').first()
  const main = $(el).children(':not(aside)').first()
  let layout = 'sidebar'
  if ($(el).is('.l-sidebar')) layout = cls(el, 'l-sidebar--right') ? 'sidebarRight' : 'sidebar'
  else if (cls(main, 'lg-col-7') && cls(aside, 'lg-col-5')) layout = 'split'
  else if (cls(main, 'lg-col-7')) layout = 'article'
  else layout = 'wide'
  const lblId = aside.attr('aria-labelledby')
  // asides wrap a single panel / nav: convert the aside itself (its children are the components)
  return {
    blockType: 'oxColumns',
    layout,
    mainTag: main.is('article') ? 'article' : 'div',
    asideFirst: cls(aside, 'c-info-aside--first'),
    asideLabel: aside.attr('aria-label') || (lblId ? txt($(`#${lblId}`)) : ''),
    main: await components(main, nctx),
    aside: await components(aside, nctx),
  }
}

/* ------------------------------------------------------------------ page walker */
async function mainBlocks(main: any, ctx: Ctx): Promise<B[]> {
  const out: B[] = []
  const sectionOf = async (s: any, band: string, theme?: string) => {
    const base: B = { band }
    if (theme) base.theme = theme
    if (cls(s, 'l-section--tight')) base.padding = 'sm'
    if (cls(s, 'l-section--flush-top')) base.flushTop = true
    const blocks = await components(s, ctx, base)
    if ($(s).attr('id') && blocks[0]) blocks[0].sec.anchor = $(s).attr('id')
    blocks.forEach((b, i) => {
      if (i > 0) b.sec.flushTop = true
      out.push(b)
    })
    return blocks
  }
  for (const el of $(main).children().toArray()) {
    const e = $(el)
    if (e.is('.c-watermark')) continue
    if (e.is('.c-hero')) out.push(await oxHero(el))
    else if (e.is('.c-page-hero')) out.push(await oxPageHero(el))
    else if (e.is('.p-split-hero')) out.push(await oxSplitHero(el))
    else if (e.is('article')) out.push(...(await mainBlocks(el, ctx)))
    else if (e.is('section.l-section')) await sectionOf(el, 'page')
    else if (e.is('.s-surface')) {
      const theme = e.attr('data-theme')
      for (const s of e.children().toArray()) {
        // search page: the "no results" template preview band belongs to the search results block
        if ($(s).find('.p-no-results').length) {
          const sr = out.find((b) => b.blockType === 'oxSearchResults') || out.flatMap((b) => b.main || []).find((b: B) => b.blockType === 'oxSearchResults')
          if (sr) {
            sr.noResults = await noResultsOf(s, ctx)
            continue
          }
        }
        await sectionOf(s, theme === 'dark' ? 'navy' : 'sky')
      }
    } else if (e.is('div') && e.find('.c-search-band').length && !e.find('.l-section').length) {
      const blocks = await components(el, ctx, { padding: 'sm' })
      blocks.forEach((b) => {
        b.sec.reveal = e.is('[data-reveal]')
        out.push(b)
      })
    } else if (txt(el)) ctx.unmapped.push(`main child ${describe(el)}`)
  }
  return out
}

function breadcrumbsOf(): B[] {
  return $('nav.c-breadcrumb li')
    .toArray()
    .map((li) => {
      const a = $(li).find('a')
      return a.length ? { label: txt(a), url: fixHref(a.attr('href')) } : { label: txt(li) }
    })
}

/* ================================================================== upserts */
/** Drop undefined / empty-array keys so Payload defaults apply. */
function compact(v: any): any {
  if (Array.isArray(v)) return v.map(compact)
  if (v && typeof v === 'object' && !(v instanceof Date)) {
    const o: B = {}
    for (const [k, x] of Object.entries(v)) {
      if (x === undefined || x === null) continue
      o[k] = compact(x)
    }
    return o
  }
  return v
}
async function upsert(collection: 'ox-pages' | 'news' | 'events', slug: string, data: B) {
  const ex = await payload.find({ collection, where: { slug: { equals: slug } }, limit: 1, depth: 0 })
  try {
    if (ex.docs[0]) return await payload.update({ collection, id: ex.docs[0].id, data: compact(data) as any, depth: 0 })
    return await payload.create({ collection, data: compact(data) as any, depth: 0 })
  } catch (err: any) {
    log('  ✗ FAILED', collection, slug, err.message, JSON.stringify(err.data?.errors || err.data || '').slice(0, 1500))
    throw err
  }
}

const summary: { slug: string; blocks: string[]; unmapped: string[] }[] = []
const blockList = (blocks: B[], depth = 0): string[] =>
  blocks.flatMap((b) => {
    const kids = [...(b.main || []).map((x: B) => ({ ...x, _w: 'main' })), ...(b.aside || []).map((x: B) => ({ ...x, _w: 'aside' })), ...(b.items || []).flatMap((t: B) => (Array.isArray(t.blocks) ? t.blocks : []))]
    const band = b.sec?.band && b.sec.band !== 'page' && depth === 0 ? `[${b.sec.band}]` : ''
    return [`${'  '.repeat(depth)}${b._w ? b._w + ': ' : ''}${b.blockType}${band}${b.head?.title ? ` “${b.head.title}”` : b.title ? ` “${b.title}”` : ''}`, ...blockList(kids, depth + 1)]
  })

async function importPage(rel: string, slug: string) {
  $ = cheerio.load(expand(rel))
  const ctx: Ctx = { slug, unmapped: [], nested: false }
  const layout = await mainBlocks($('main'), ctx)
  const title = clean($('title').text()).replace(/\s+–\s+University Name$/, '') || 'University Name'
  const data: B = {
    title,
    slug,
    metaDescription: $('meta[name=description]').attr('content') || '',
    hideFeedback: !$('[data-feedback]').length,
    breadcrumbs: breadcrumbsOf(),
    layout,
  }
  await upsert('ox-pages', slug, data)
  summary.push({ slug, blocks: blockList(layout), unmapped: ctx.unmapped })
}

/** News article / Event detail: hero → collection fields, everything after the hero → ox.layout. */
async function importNewsArticle() {
  $ = cheerio.load(expand('news/article/index.html'))
  const ctx: Ctx = { slug: `news/${NEWS_SLUG}`, unmapped: [], nested: false }
  const hero = await oxPageHero($('.c-page-hero'))
  $('.c-page-hero').remove()
  const layout = await mainBlocks($('main'), ctx)
  const dt = hero.badges?.find((b: B) => b.date)?.date
  const data: B = {
    title: hero.title,
    slug: NEWS_SLUG,
    category: (hero.tags || []).map((t: B) => t.label).join(', '),
    publishedAt: dt,
    author: clean((hero.byline?.name || '').replace(/^By\s+/, '')),
    excerpt: lexToText(hero.intro),
    status: 'published',
    ox: {
      t2Only: true,
      image: hero.image,
      caption: hero.caption,
      tags: hero.tags,
      tagsLabel: hero.tagsLabel || 'Topics',
      readingTime: hero.badges?.find((b: B) => /reading/i.test(b.label))?.value,
      byline: hero.byline,
      layout,
    },
  }
  await upsert('news', NEWS_SLUG, data)
  summary.push({ slug: `news → ${NEWS_SLUG}`, blocks: ['(hero from news fields)', ...blockList(layout)], unmapped: ctx.unmapped })
}
async function importEvent() {
  $ = cheerio.load(expand('events/event/index.html'))
  const ctx: Ctx = { slug: `events/${EVENT_SLUG}`, unmapped: [], nested: false }
  const hero = await oxPageHero($('.c-page-hero'))
  $('.c-page-hero').remove()
  const layout = await mainBlocks($('main'), ctx)
  const metaRows: B[] = hero.meta || []
  const start = metaRows.find((m) => m.datetime)?.datetime || '2026-11-12T18:00'
  const time = metaRows.find((m) => m.icon === 'clock')?.text || ''
  const endTime = (time.split('–')[1] || '').trim()
  const data: B = {
    title: hero.title,
    slug: EVENT_SLUG,
    startDate: new Date(`${start}:00.000Z`).toISOString(),
    ...(endTime ? { endDate: new Date(`${start.slice(0, 10)}T${endTime}:00.000Z`).toISOString() } : {}),
    timeString: time,
    location: metaRows.find((m) => m.icon === 'map-pin')?.text,
    description: lexToText(hero.intro),
    ox: { t2Only: true, image: hero.image, caption: hero.caption, tags: hero.tags, tagsLabel: hero.tagsLabel || 'Event categories', meta: metaRows, layout },
  }
  await upsert('events', EVENT_SLUG, data)
  summary.push({ slug: `events → ${EVENT_SLUG}`, blocks: ['(hero from event fields)', ...blockList(layout)], unmapped: ctx.unmapped })
}
const lexToText = (state: any): string => {
  const walk = (n: any): string => (n.text || '') + (n.children || []).map(walk).join('')
  return state ? clean(walk(state.root)) : ''
}

/* ================================================================== globals */
async function importGlobals() {
  $ = cheerio.load(expand('index.html'))
  const header = $('header.c-header')
  const logoImg = header.find('.c-header__logo img')
  const siteName = clean((logoImg.attr('alt') || 'University Name').replace(/\s+—\s+home$/, ''))
  const filledLogo = await img('assets/images/logo.svg', `${siteName} — home`)
  const levels = (id: string) => $(`#${id}`)
  const linksOfLevel = (lvl: any) => $(lvl).find('.c-megamenu__links').first().children('li').toArray()
  const items: B[] = []
  for (const li of header.find('.c-megamenu__level--root > ul').first().children('li').toArray()) {
    const top = $(li).children().first()
    const label = txt(top)
    if (top.is('a')) {
      items.push({ label, url: fixHref(top.attr('href')), subItems: [] })
      continue
    }
    const lvl = levels(top.attr('data-mm-open')!)
    const subItems: B[] = []
    for (const sli of linksOfLevel(lvl)) {
      const c = $(sli).children().first()
      if (c.is('button')) {
        const l3 = levels(c.attr('data-mm-open')!)
        subItems.push({
          label: txt(c),
          url: fixHref(l3.find('.c-megamenu__parent').attr('href')),
          sublinks: linksOfLevel(l3).map((x) => ({ label: txt($(x).find('a')), url: fixHref($(x).find('a').attr('href')) })),
        })
      } else subItems.push({ label: txt(c), url: fixHref(c.attr('href')), sublinks: [] })
    }
    items.push({ label, url: fixHref(lvl.find('.c-megamenu__parent').attr('href')), subItems })
  }
  const promo = header.find('.c-megamenu__promo')
  const sp = header.find('#site-search')
  await payload.updateGlobal({
    slug: 'ox-header',
    depth: 0,
    data: compact({
      branding: {
        siteName,
        logoReverse: await img(logoImg.attr('src'), logoImg.attr('alt') || ''),
        logoFilled: filledLogo,
        logoWidth: Number(logoImg.attr('width') || 88),
        logoHeight: Number(logoImg.attr('height') || 88),
      },
      styling: { theme: header.attr('data-theme') === 'light' ? 'light' : 'dark', overlayOnHero: true, sticky: header.is('[data-sticky]') },
      utilityLinks: header.find('.c-header__utility a').toArray().map((a) => link(a)),
      searchPanel: {
        enabled: true,
        toggleLabel: txt(header.find('[aria-controls=site-search] .u-ul')),
        heading: txt(sp.find('h2')),
        intro: txt(sp.find('.c-search-panel__body > p')),
        actionUrl: fixHref(sp.find('form').attr('action')),
        queryParam: sp.find('input').attr('name') || 'q',
        placeholder: sp.find('input').attr('placeholder') || 'Search',
        quickLinks: sp.find('.c-search-panel__quick a').toArray().map((a) => ({ label: txt(a), url: fixHref($(a).attr('href')) })),
      },
      megaMenu: {
        enabled: true,
        toggleLabel: txt(header.find('[aria-controls=site-menu] .u-ul')),
        items,
        promo: {
          enabled: promo.length > 0,
          image: await imgOf(promo),
          heading: txt(promo.find('h2')),
          text: txt(promo.find('p')),
          linkLabel: vis(promo.find('a.c-btn')),
          linkUrl: fixHref(promo.find('a.c-btn').attr('href')),
        },
      },
    }) as any,
  })

  const footer = $('footer.c-footer')
  const flogo = footer.find('.c-footer__logo img')
  await payload.updateGlobal({
    slug: 'ox-footer',
    depth: 0,
    data: compact({
      branding: {
        logo: await img(flogo.attr('src'), flogo.attr('alt') || ''),
        logoAlt: flogo.attr('alt'),
        logoUrl: fixHref(footer.find('.c-footer__logo').attr('href')),
        logoWidth: Number(flogo.attr('width') || 132),
        logoHeight: Number(flogo.attr('height') || 132),
      },
      styling: { theme: footer.attr('data-theme') === 'dark' ? 'dark' : 'light' },
      columns: footer
        .find('.c-footer__main nav')
        .toArray()
        .map((n) => ({ heading: txt($(n).find('h2')), links: $(n).find('a').toArray().map((a) => link(a)) })),
      social: {
        title: txt(footer.find('.c-footer__social-title')),
        links: footer
          .find('.c-footer__social-list a')
          .toArray()
          .map((a) => ({ platform: iconOf(a), label: $(a).attr('aria-label'), url: $(a).attr('href') || '#' })),
      },
      bottomBar: {
        copyrightText: clean(footer.find('.c-footer__bar p').clone().children().remove().end().text().replace('©', '')),
        showDynamicYear: footer.find('[data-year]').length > 0,
        legalLinks: footer.find('.c-footer__legal a').toArray().map((a) => link(a)),
      },
    }) as any,
  })

  $ = cheerio.load(expand('about/index.html'))
  const fb = $('[data-feedback]')
  const answers = fb.find('[data-feedback-answer]')
  await payload.updateGlobal({
    slug: 'ox-theme-settings',
    depth: 0,
    data: compact({
      typography: { bodyFont: 'dm-sans', headingFont: 'source-serif-4', headingWeight: 350, baseFontSize: 16 },
      feedback: {
        enabled: fb.length > 0,
        heading: txt(fb.find('.c-feedback__title')),
        yesLabel: txt(answers.filter('[data-feedback-answer=yes]')),
        noLabel: txt(answers.filter('[data-feedback-answer=no]')),
        thanksMessage: txt(fb.find('.c-feedback__thanks')),
      },
      watermark: { enabled: $('.c-watermark--page').length > 0, customImage: await img($('.c-watermark--page img').attr('src'), ''), opacity: 100 },
    }) as any,
  })
  log('globals: ox-header, ox-footer, ox-theme-settings updated')
}

/* ================================================================== run */
if (!only) await importGlobals()
for (const [rel, slug] of Object.entries(PAGES)) {
  if (only && only !== slug) continue
  await importPage(rel, slug)
}
if (!only) {
  await importNewsArticle()
  await importEvent()
}

log('\n================ per-page summary ================')
let unmappedTotal = 0
for (const s of summary) {
  log(`\n▶ ${s.slug} — ${s.blocks.filter((b) => !b.startsWith(' ') && !b.startsWith('(')).length} top-level blocks`)
  for (const b of s.blocks) log('   ' + b)
  if (s.unmapped.length) {
    unmappedTotal += s.unmapped.length
    for (const u of s.unmapped) log('   ⚠ UNMAPPED: ' + u)
  }
}
const imagesOnDisk = fs.readdirSync(path.join(PROTO, 'assets/images')).filter((f) => /\.(svg|png|jpe?g|webp|gif)$/i.test(f))
log(`\nunmapped sections: ${unmappedTotal}`)
log(`media used: ${usedMedia.size} files (proto-ox/assets/images has ${imagesOnDisk.length}; unused: ${imagesOnDisk.filter((f) => !usedMedia.has(f)).join(', ') || 'none'})`)
for (const c of ['ox-pages', 'ox-media', 'news', 'events'] as const) log(`count ${c}: ${(await payload.count({ collection: c })).totalDocs}`)
process.exit(0)
