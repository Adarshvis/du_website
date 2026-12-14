/**
 * Imports the static prototype (proto/**) into Payload: media, pages, news, globals.
 * Idempotent: media is deduped by filename, pages/news are upserted by slug.
 * Usage: npm run import:proto   (add `-- --only=about-usf/index.html` to import a single page)
 */
process.env.PAYLOAD_PUSH = 'false' // schema is applied with `npm run db:push`; never prompt here
import fs from 'fs'
import os from 'os'
import path from 'path'
import * as cheerio from 'cheerio'
import { JSDOM } from 'jsdom'
import { getPayload } from 'payload'
import { convertHTMLToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'

const { default: config } = await import('../payload.config')

const ROOT = process.cwd()
const PROTO = path.join(ROOT, 'proto')
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7)

type B = Record<string, any>
const payload = await getPayload({ config })
const editorConfig = await editorConfigFactory.default({ config: payload.config })

/* ------------------------------------------------------------------ helpers */
const clean = (s: string | undefined | null) => (s || '').replace(/[\s ]+/g, ' ').trim()
const txt = (el: any) => clean(el?.text?.())
const abs = (u: string) => u
const log = (...a: any[]) => console.log(...a)

/** Root-relative CMS url for a prototype href. `dir` = folder of the page holding the link ('' for root). */
function fixHref(href: string | undefined, dir: string): string {
  const h = (href || '').trim().replace(/\{\{root\}\}/g, '')
  if (!h) return ''
  if (/^(https?:|mailto:|tel:|#|javascript:|\/\/)/i.test(h)) return h
  const m = h.match(/^([^#?]*)([#?].*)?$/)!
  const p = m[1]
  const tail = m[2] || ''
  if (!p) return tail
  let r = path.posix.normalize(path.posix.join(dir, p)).replace(/^(\.\.\/)+/, '')
  if (r.startsWith('assets/')) return '/' + r + tail
  if (/\.(pdf|docx?|xlsx?|pptx?|zip|jpe?g|png|gif|svg|mp4)$/i.test(r)) return '/' + r + tail
  r = r.replace(/(^|\/)index\.html$/, '').replace(/\.html?$/, '').replace(/\/$/, '')
  r = r.replace(/^news\/\d{4}\//, 'news/').replace(/^news\/listing$/, 'news')
  return '/' + (r === '.' ? '' : r) + tail
}

/* ------------------------------------------------------------------ media */
const mediaCache = new Map<string, number>()
const mediaAlt = new Map<number, string>()

async function uploadFile(file: string, filename: string, alt: string): Promise<number> {
  const key = filename
  if (mediaCache.has(key)) return mediaCache.get(key)!
  const found = await payload.find({
    collection: 'media',
    where: { filename: { in: [filename, filename.replace(/ /g, '-')] } },
    limit: 1,
    depth: 0,
  })
  let doc: any = found.docs[0]
  if (!doc) {
    doc = await payload.create({ collection: 'media', data: { alt }, filePath: file })
    if (doc.filename !== filename) log('  (media stored as', doc.filename, 'for', filename + ')')
  } else if (alt && !doc.alt) {
    await payload.update({ collection: 'media', id: doc.id, data: { alt }, depth: 0 })
  }
  mediaCache.set(key, doc.id)
  mediaAlt.set(doc.id, alt)
  return doc.id
}

const missing = new Set<string>()
/** Upload the asset referenced by `src` (relative to the page folder `dir`). Remote/unknown -> null. */
async function img(src: string | undefined, dir: string, alt = ''): Promise<number | null> {
  if (!src) return null
  src = src.trim().split('?')[0].replace(/\{\{root\}\}/g, '')
  if (!src || /^(https?:|data:|\/\/)/i.test(src)) return null
  const rel = decodeURIComponent(src)
  const cands = [
    path.join(PROTO, dir, rel),
    path.join(PROTO, rel),
    path.join(ROOT, 'public', rel.replace(/^(\.\.\/)+/, '')),
    path.join(ROOT, 'public', path.posix.normalize(path.posix.join(dir, rel)).replace(/^(\.\.\/)+/, '')),
  ]
  const file = cands.find((c) => fs.existsSync(c) && fs.statSync(c).isFile())
  if (!file) {
    if (!missing.has(src)) {
      missing.add(src)
      log('  ! missing asset', src)
    }
    return null
  }
  return uploadFile(file, path.basename(file), clean(alt))
}

async function svgMedia(svg: any, $: cheerio.CheerioAPI, filename: string, alt: string) {
  const el = $(svg).clone()
  el.attr('xmlns', 'http://www.w3.org/2000/svg')
  el.removeAttr('aria-hidden')
  const file = path.join(os.tmpdir(), filename)
  fs.writeFileSync(file, `<?xml version="1.0" encoding="UTF-8"?>\n${$.html(el)}`)
  return uploadFile(file, filename, alt)
}

/* ------------------------------------------------------------------ rich text */
const INLINE = new Set(['a', 'span', 'strong', 'b', 'em', 'i', 'u', 'br', 'sup', 'sub', 'abbr', 'small', 'code', 'mark', 'cite', 'time'])

/** Normalise prototype prose HTML for Lexical: root-relative links, no wrappers/attributes/noise. */
function prepareHtml(html: string, dir: string): string {
  const $ = cheerio.load(`<body>${html}</body>`)
  const body = $('body')
  body.find('script,style,svg,noscript,.hidden,.u-hidden,.a2a_kit,.sr-only').remove()
  body.find('img').remove() // images are handled as their own blocks / upload nodes
  body.find('a').each((_, a) => {
    const href = fixHref($(a).attr('href'), dir).replace(/ /g, '%20')
    if (!href) {
      $(a).replaceWith($(a).html() || '')
      return
    }
    const attribs = { href, target: $(a).attr('target') }
    for (const k of Object.keys(a.attribs)) delete a.attribs[k]
    if (href) a.attribs.href = href
    if (attribs.target === '_blank') a.attribs.target = '_blank'
  })
  body.find('*').each((_, e: any) => {
    if (e.tagName !== 'a') for (const k of Object.keys(e.attribs || {})) delete e.attribs[k]
  })
  // unwrap block wrappers (div/section/etc.) so only p/h*/ul/ol/blockquote/table-free prose remains
  for (let i = 0; i < 6; i++) body.find('div,section,article,header,footer,figure,figcaption,main,aside,nav,center,font').each((_, e) => {
    $(e).replaceWith($(e).html() || '')
  })
  body.find('p').each((_, p) => {
    if (!txt($(p)) && !$(p).find('br').length) $(p).remove()
  })
  // wrap loose inline runs in <p>
  const out: string[] = []
  let run = ''
  const flush = () => {
    if (clean(cheerio.load(run).text())) out.push(`<p>${run.trim()}</p>`)
    run = ''
  }
  body.contents().each((_, n: any) => {
    if (n.type === 'text') run += $.html(n)
    else if (n.type === 'tag' && INLINE.has(n.tagName)) run += $.html(n)
    else if (n.type === 'tag') {
      flush()
      out.push($.html(n))
    }
  })
  flush()
  return out.join('\n').replace(/&nbsp;/g, ' ')
}

function lexical(html: string): any | null {
  if (!clean(cheerio.load(html).text())) return null
  const state: any = convertHTMLToLexical({ editorConfig, html, JSDOM: JSDOM as any })
  if (!state?.root?.children?.length) return null
  return state
}

function richText(html: string, dir: string) {
  return lexical(prepareHtml(html, dir))
}

/* ------------------------------------------------------------------ block conversion */
type Ctx = { $: cheerio.CheerioAPI; dir: string; styleImgs: { inside: string[]; outside: string[] } }

const links = ($: cheerio.CheerioAPI, els: any, dir: string) =>
  els
    .map((_: number, a: any) => {
      const l: B = { label: txt($(a)), url: fixHref($(a).attr('href'), dir) || '#' }
      if ($(a).attr('target') === '_blank') l.newTab = true
      return l
    })
    .get()
    .filter((l: B) => l.label)

const nt = (a: any) => ($(a).attr('target') === '_blank' ? { newTab: true } : {})
let $: cheerio.CheerioAPI // current page (set per page); helper closures use it via ctx
const cls = (el: any, c: string) => el?.attribs?.class?.split(/\s+/).includes(c)
const hasCls = (el: any, re: RegExp) => (el?.attribs?.class || '').split(/\s+/).some((c: string) => re.test(c))

/** Text with <br> as newlines. */
function textBr(el: any): string {
  const c = $(el).clone()
  c.find('br').replaceWith('\n')
  return c.text().split('\n').map(clean).filter(Boolean).join('\n')
}

function urlsIn(css: string): string[] {
  return [...css.matchAll(/url\(\s*['"]?([^'")]+?)['"]?\s*\)/g)].map((m) => m[1]).filter((u) => !/^https?:/i.test(u))
}
function parseStyles(css: string) {
  const inside: string[] = []
  const rest = css.replace(/@media[^{]*\{([\s\S]*?\}\s*)\}/g, (_m, inner) => {
    inside.push(...urlsIn(inner))
    return ''
  })
  return { inside, outside: urlsIn(rest) }
}

function cta(ctx: Ctx, item: any): Promise<B> {
  return (async () => {
    const a = $(item).find('a.cta_link').first()
    const wrap = a.length ? a : $(item)
    const iconCls = (wrap.find('[class*="cta_icon-"]').attr('class') || '').match(/cta_icon-([a-z0-9-]+)/)
    const r: B = {
      headline: txt(wrap.find('.cta_headline')),
      text: txt(wrap.find('.cta_text')),
      url: a.length ? fixHref(a.attr('href'), ctx.dir) : '',
    }
    if (iconCls) r.icon = iconCls[1]
    if (a.attr('target') === '_blank') r.newTab = true
    return r
  })()
}

async function convertChildren(ctx: Ctx, parent: any): Promise<B[]> {
  const nodes = parent.contents().get()
  const out: B[] = []
  let prose: any[] = []
  const flush = () => {
    if (!prose.length) return
    const rt = richText(prose.map((n) => $.html(n)).join(''), ctx.dir)
    if (rt) out.push({ blockType: 'richText', content: rt })
    prose = []
  }
  for (const n of nodes) {
    if (n.type === 'text') {
      if (clean(n.data)) prose.push(n)
      continue
    }
    if (n.type !== 'tag') continue
    const r = await component(ctx, n)
    if (r === null) prose.push(n)
    else {
      flush()
      out.push(...r)
    }
  }
  flush()
  return mergeBlocks(out)
}

function mergeBlocks(list: B[]): B[] {
  const out: B[] = []
  for (const b of list) {
    const p = out[out.length - 1]
    if (p && p.blockType === b.blockType) {
      if (b.blockType === 'accordion') { p.items.push(...b.items); continue }
      if (b.blockType === 'dateList') { p.items.push(...b.items); continue }
      if (b.blockType === 'buttonRow' && !!p.centered === !!b.centered) { p.buttons.push(...b.buttons); continue }
    }
    out.push(b)
  }
  return out
}

/** Returns blocks for a recognised component, [] for ignorable, null when the element is prose. */
async function component(ctx: Ctx, el: any): Promise<B[] | null> {
  const e = $(el)
  const tag: string = el.tagName
  const dir = ctx.dir
  if (['script', 'style', 'noscript'].includes(tag)) return []
  if (tag === 'br') return null
  if (tag === 'hr') {
    const c = el.attribs.class || ''
    return [{ blockType: 'divider', style: /hr-heavy/.test(c) ? 'heavy' : /hr-teal/.test(c) ? 'teal-medium' : 'plain' }]
  }
  if (tag === 'table') return [await dataTable(ctx, e)]
  if (tag === 'blockquote' && cls(el, 'c-blockquote'))
    return [{ blockType: 'blockquote', text: txt(e.find('.c-blockquote_text')), attribution: txt(e.find('.c-blockquote_attribution')) }]
  if (tag === 'omnicms-calendar') {
    const out: B[] = []
    if (e.attr('data-title')) out.push({ blockType: 'stylizedHeader', text: e.attr('data-title'), level: 'h2' })
    const rt = e.attr('data-subtitle') ? richText(`<p>${e.attr('data-subtitle')}</p>`, dir) : null
    if (rt) out.push({ blockType: 'richText', content: rt })
    return out
  }
  if (tag === 'a' && cls(el, 'snippetButton')) return [{ blockType: 'buttonRow', buttons: links($, e, dir) }]
  if (tag === 'p' && e.children('a.snippetButton').length && !txt(e.clone().children('a.snippetButton').remove().end()))
    return [{ blockType: 'buttonRow', buttons: links($, e.children('a.snippetButton'), dir), centered: /center/.test(e.attr('style') || '') || undefined }]
  if (tag === 'p' || /^h[1-6]$/.test(tag) || ['ul', 'ol', 'span', 'a', 'strong', 'em', 'b', 'i', 'blockquote', 'pre', 'sup', 'sub'].includes(tag)) {
    // images inside prose (p, headings, lists) become image blocks; the remaining text stays prose
    if (e.find('img').length) {
      const out: B[] = []
      for (const im of e.find('img').get()) {
        const id = await img($(im).attr('src'), dir, $(im).attr('alt'))
        if (id) out.push({ blockType: 'mediaImage', image: id, size: 'plain', align: 'none', linkUrl: fixHref($(im).closest('a').attr('href'), dir) || undefined })
      }
      const rest = e.clone()
      rest.find('img').remove()
      const rt = txt(rest) ? richText($.html(rest), dir) : null
      if (rt) out.push({ blockType: 'richText', content: rt })
      return out
    }
    return null
  }
  const c = (el.attribs?.class || '') as string

  /* ---------- named components ---------- */
  if (hasCls(el, /^stylized-header-container/)) {
    const h = e.find('h2,h3').first()
    return [{ blockType: 'stylizedHeader', text: txt(h), level: h.get(0)?.tagName === 'h3' ? 'h3' : 'h2', centered: /--centered/.test(c) || undefined, anchorId: h.attr('id') || undefined }]
  }
  if (hasCls(el, /^snippetMedia/) && !hasCls(el, /^snippetMedia_/)) {
    const out: B[] = []
    const sz = (c.match(/snippetMedia--(small|medium|large)/) || [])[1] || 'plain'
    const al = (c.match(/snippetMedia--(?:small|medium|large)-(left|right)/) || [])[1] || 'none'
    const caption = txt(e.find('.snippetMedia_caption').first())
    for (const im of e.find('img').get()) {
      const id = await img($(im).attr('src'), dir, $(im).attr('alt'))
      if (id) out.push({ blockType: 'mediaImage', image: id, size: sz, align: al, caption: caption || undefined, linkUrl: fixHref($(im).closest('a').attr('href'), dir) || undefined })
    }
    // text that lives inside the media wrapper (news articles) stays as prose
    const rest = e.clone()
    rest.find('img,.snippetMedia_caption').remove()
    const rt = txt(rest) ? richText(rest.html() || '', dir) : null
    if (rt) out.push({ blockType: 'richText', content: rt })
    return out
  }
  if (cls(el, 'u-media') || (tag === 'div' && e.children('iframe').length === 1 && !txt(e))) {
    const f = e.find('iframe').first()
    if (f.length)
      return [{ blockType: 'embed', title: f.attr('title') || 'Embedded content', src: f.attr('src'), width: +(f.attr('width') || 0) || undefined, height: +(f.attr('height') || 0) || 314, wrap: cls(el, 'u-media') }]
  }
  if (tag === 'iframe')
    return [{ blockType: 'embed', title: e.attr('title') || 'Embedded content', src: e.attr('src'), height: +(e.attr('height') || 0) || 314, wrap: false }]
  const grid = c.match(/snippetImageGrid--(\d)/)
  if (grid || hasCls(el, /^snippetGrid$/)) {
    const items: B[] = []
    for (const it of e.find(grid ? '.snippetImageGrid_item' : '.snippetGrid_item, .u-flexItem--mid, .u-flexItem--large').get()) {
      const i = $(it).find('img').first()
      const id = await img(i.attr('src'), dir, i.attr('alt'))
      if (!id) continue
      const more = $(it).find('a.u-more').first()
      items.push({
        image: id,
        caption: $(it).children('p').filter((_, p) => !$(p).find('a.u-more').length).get().map((p) => textBr(p)).filter(Boolean).join(String.fromCharCode(10)) || undefined,
        linkLabel: more.length ? txt(more) : undefined,
        linkUrl: more.length ? fixHref(more.attr('href'), dir) : undefined,
        ...(more.length ? nt(more) : {}),
      })
    }
    return [{ blockType: 'imageGrid', kind: grid ? 'imageGrid' : 'snippetGrid', columns: grid ? grid[1] : String(Math.min(4, Math.max(2, items.length)) as any), items }]
  }
  if (cls(el, 'snippetRotator') || hasCls(el, /^snippetRotator$/)) {
    const slides: B[] = []
    for (const s of e.find('.snippetRotator_slide').get()) {
      const st = $(s).find('.snippetRotator_image').attr('style') || ''
      const u = urlsIn(st)[0]
      const id = await img(u, dir, '')
      if (!id) continue
      const cap = txt($(s).find('.snippetRotator_caption p').first())
      slides.push({ image: id, caption: cap || undefined })
    }
    return [{ blockType: 'rotator', slides }]
  }
  if (cls(el, 'imageSection')) {
    const id = await img(urlsIn(e.attr('style') || '')[0], dir, txt(e.find('p.hidden')))
    return id ? [{ blockType: 'imageBanner', image: id, text: txt(e.find('.hidden')) || undefined }] : []
  }
  if (c === 'jumbotron' || cls(el, 'jumbotron')) {
    const i = e.find('.jumbotron-image img').first()
    const id = await img(i.attr('src'), dir, i.attr('alt'))
    const a = e.find('a.jumbotron-link').first()
    return id ? [{ blockType: 'featureBanner', image: id, text: txt(e.find('.jumbotron-content')), url: fixHref(a.attr('href'), dir) || undefined, ...nt(a.get(0)) }] : []
  }
  if (cls(el, 'snippetCallout')) return [await callout(ctx, e, false)]
  if (cls(el, 'u-wrapper--lg') && e.find('.secondaryContent').length && !e.find('.ctaRegion').length) {
    const s = e.find('.secondaryContent').first()
    const a = s.find('.secondaryContent_heading a').first()
    const i = s.find('.secondaryContent_image img').first()
    return [{
      blockType: 'secondaryContent',
      heading: txt(s.find('.secondaryContent_heading')),
      url: fixHref(a.attr('href'), dir) || undefined,
      ...nt(a.get(0)),
      image: await img(i.attr('src'), dir, i.attr('alt')),
      body: richText(s.find('.secondaryContent_text').html() || '', dir),
    }]
  }
  if (cls(el, 'secondaryContent')) return component(ctx, $('<div class="u-wrapper--lg"></div>').append(e.clone()).get(0))
  if (hasCls(el, /^highlighted-content(--|$)/)) {
    const v = (c.match(/highlighted-content--(default|light|dark)/) || [])[1] || 'default'
    const hl = e.find('a.highlighted-content_headingLink').first()
    const btn = e.find('.highlighted-content_btn a').first()
    const i = e.find('.highlighted-content_image img').first()
    const l1 = txt(e.find('.highlighted-content_headingText--1'))
    const l2 = txt(e.find('.highlighted-content_headingText--2'))
    return [{
      blockType: 'highlightedContent',
      variant: v,
      reverse: e.find('.highlighted-content_inner').hasClass('u-flex--reverse') || undefined,
      headingLine1: l1 || undefined,
      heading: l2 || txt(e.find('.highlighted-content_heading')) || l1,
      headingUrl: fixHref(hl.attr('href') || e.find('.highlighted-content_imageLink').attr('href'), dir) || undefined,
      ...nt(hl.get(0)),
      text: textBr(e.find('p.highlighted-content_text').first()) || undefined,
      buttonLabel: btn.length ? txt(btn) : undefined,
      buttonUrl: btn.length ? fixHref(btn.attr('href'), dir) : undefined,
      image: await img(i.attr('src'), dir, i.attr('alt')),
    }]
  }
  if ((cls(el, 'widgetRegion') || cls(el, 'ctaRegion')) && e.find('.cta_item').length && !e.find('.widget_text,.widget_buttons,.widget_feature,.widget_newsBlock').length) {
    const items = []
    for (const it of e.find('.cta_item').get()) items.push(await cta(ctx, it))
    const hd = e.find('.widgetRegion_heading').first()
    return [{
      blockType: 'ctaGrid',
      heading: txt(hd.find('span').first()) || txt(hd),
      hideHeading: hd.hasClass('widgetRegion_heading--hidden') || !hd.length,
      variant: /ctaRegion--largeExtra/.test(c) ? 'largeExtra' : /ctaRegion--highlighted/.test(c) ? 'highlighted' : 'standard',
      pop: e.find('.ctas--pop').length > 0,
      constrain: cls(el, 'u-wrapper') || undefined,
      items,
    }]
  }
  if (cls(el, 'widgetRegion')) return await widgetRegion(ctx, e)
  if (cls(el, 'featureRegion')) return [await featureRegion(ctx, e)]
  if (tag === 'section' && cls(el, 'infoSection'))
    return [{
      blockType: 'infoSection',
      heading: txt(e.find('.infoSection_heading').first()),
      description: txt(e.children('p').first()) || undefined,
      items: e.find('li.infoSection_item').get().map((li) => {
        const a = $(li).find('a.infoSection_link').first()
        return { label: txt(a), url: fixHref(a.attr('href'), dir) || '#', ...nt(a.get(0)), badge: txt($(li).find('.badge')) || undefined }
      }),
    }]
  if (cls(el, 'snippetButtonRow'))
    return [{ blockType: 'buttonRow', buttons: links($, e.find('a.snippetButton'), dir) }]
  if (cls(el, 'c-calloutText')) {
    const body = e.clone()
    body.find('.c-calloutText_heading').remove()
    return [{ blockType: 'calloutText', heading: txt(e.find('.c-calloutText_heading')) || undefined, body: richText(body.html() || '', dir), green: cls(el, 'c-calloutText--green') }]
  }
  if (cls(el, 'dateItem')) {
    const m = e.find('.dateItem_month abbr').first()
    return [{
      blockType: 'dateList',
      items: [{
        heading: txt(e.find('.dateItem_heading')),
        url: fixHref(e.find('a.dateItem_link').attr('href'), dir) || '#',
        monthAbbr: txt(m),
        monthFull: m.attr('title') || txt(m),
        day: txt(e.find('.dateItem_day')),
        summary: txt(e.find('.dateItem_summary')) || undefined,
        actionLabel: txt(e.find('.dateItem_action')) || undefined,
      }],
    }]
  }
  if (cls(el, 'snippetToggle')) {
    return [{
      blockType: 'accordion',
      items: [{ title: txt(e.find('.snippetToggle_toggle').first()), blocks: await convertChildren(ctx, e.find('.snippetToggle_content').first()) }],
    }]
  }
  if (cls(el, 'fullContent-band')) {
    const kids = e.children().get().filter((k) => k.type === 'tag')
    if (kids.length === 1 && cls(kids[0], 'snippetCallout')) return [await callout(ctx, $(kids[0]), true)]
    return [{ blockType: 'contentBand', blocks: await convertChildren(ctx, e) }]
  }
  if (hasCls(el, /^u-flex--(mid|large)$/) && e.children().filter((_, k) => hasCls(k, /^u-flexItem--/)).length) {
    const cols: B[] = []
    for (const k of e.children().filter((_, k) => hasCls(k, /^u-flexItem--/)).get()) {
      const inner = $(k).children().get().filter((x) => x.type === 'tag')
      const band = inner.length === 1 && cls(inner[0], 'fullContent-band')
      cols.push({ band: band || undefined, blocks: await convertChildren(ctx, band ? $(inner[0]) : $(k)) })
    }
    return [{ blockType: 'twoColumn', ratio: cls(el, 'u-flex--large') ? 'large' : 'mid', columns: cols }]
  }
  if (cls(el, 'snippetCallout_image')) return component(ctx, $('<p></p>').append(e.find('img').first().clone()).get(0))
  if (cls(el, 'sectionHeading')) return null // prose: becomes an <h1> paragraph run (see richText)
  if (cls(el, 'lead') || cls(el, 'paragraph')) return null
  if (cls(el, 'widget_textTitle') || tag === 'h2' || tag === 'h3') return null
  if (tag === 'a' || tag === 'img' || tag === 'li') return null

  // any other wrapper: look through it
  if (tag === 'div' || tag === 'section' || tag === 'article' || tag === 'main' || tag === 'header') {
    if (!e.children().length) return txt(e) ? null : []
    const kids = await convertChildren(ctx, e)
    return kids
  }
  return null
}

async function callout(ctx: Ctx, e: any, band: boolean): Promise<B> {
  const dir = ctx.dir
  const t = e.find('.snippetCallout_text').first()
  const hEl = t.find('.snippetHeading, h2, h3').first()
  const ha = hEl.find('a').first()
  const body = t.clone()
  body.find('.snippetHeading, h2, h3').first().remove()
  const more = body.find('a.u-more')
  const lk = links($, more, dir)
  more.each((_: number, a: any) => {
    const p = $(a).closest('p')
    if (p.length && !clean(p.clone().find('a.u-more').remove().end().text())) p.remove()
    else $(a).remove()
  })
  const i = e.find('.snippetCallout_image img').first()
  const ia = e.find('.snippetCallout_image a').first()
  return {
    blockType: 'snippetCallout',
    heading: txt(hEl) || undefined,
    headingUrl: fixHref(ha.attr('href'), dir) || undefined,
    headingLevel: hEl.get(0)?.tagName === 'h3' ? 'h3' : 'h2',
    body: richText(body.html() || '', dir),
    links: lk.map((l: B) => ({ ...l, label: l.label.replace(/[»>]+$/, '').trim() })),
    image: await img(i.attr('src'), dir, i.attr('alt')),
    imageUrl: fixHref(ia.attr('href'), dir) || undefined,
    reverse: e.hasClass('u-flex--reverse') || undefined,
    top: e.hasClass('snippetCallout--top') || undefined,
    band: band || undefined,
  }
}

async function dataTable(ctx: Ctx, e: any): Promise<B> {
  const dir = ctx.dir
  const shaded = (c: any) => /dce7e4/i.test($(c).attr('style') || '') || undefined
  const cellOf = (c: any, th: boolean): B => {
    const cell = $(c)
    const aa = cell.find('a')
    const sole = aa.length === 1 && txt(cell) === txt(aa)
    return {
      text: textBr(c),
      url: sole ? fixHref(aa.attr('href'), dir) : undefined,
      bold: (cell.children('strong,b').length === 1 && txt(cell.children('strong,b')) === txt(cell)) || undefined,
      isHeader: th || undefined,
      shaded: shaded(c),
    }
  }
  const headers = e.find('thead th, thead td').get().map((c: any) => ({ text: textBr(c), shaded: shaded(c) }))
  const rows = e
    .find(e.find('tbody').length ? 'tbody tr' : 'tr')
    .get()
    .filter((r: any) => !$(r).closest('thead').length)
    .map((r: any) => ({ cells: $(r).children('td,th').get().map((c: any) => cellOf(c, c.tagName === 'th')) }))
  // header row living in <tbody> as <th> only
  return { blockType: 'dataTable', striped: e.hasClass('table-bordered-striped'), headers, rows }
}

async function widgetRegion(ctx: Ctx, e: any): Promise<B[]> {
  const extras: B[] = [] // tables / images found inside text widgets become their own blocks after the region
  const dir = ctx.dir
  const hd = e.children('.widgetRegion_heading').first()
  const widgets: B[] = []
  for (const w of e.find('.widgets > .widget').get()) {
    const we = $(w)
    const width = ((we.attr('class') || '').match(/widget--(\d)/) || [])[1] || '1'
    const nameEl = we.find('.widget_name').first()
    const nameA = nameEl.find('a').first()
    const base: B = { width, name: txt(nameEl) || undefined, nameUrl: fixHref(nameA.attr('href'), dir) || undefined }
    const btns = we.find('.widget_buttons')
    const feat = we.find('.widget_feature')
    const news = we.find('.widget_newsBlock')
    const grid = we.find('.widget_imageGrid')
    if (btns.length) {
      widgets.push({ ...base, type: 'buttons', buttons: links($, btns.find('a.u-btn, a'), dir) })
    } else if (feat.length) {
      const i = feat.find('img').first()
      widgets.push({
        ...base,
        type: 'feature',
        image: await img(i.attr('src'), dir, i.attr('alt')),
        imageUrl: fixHref(feat.find('a.widget_featureLink').attr('href'), dir) || undefined,
        featureText: txt(feat.find('.widget_featureText')) || undefined,
      })
    } else if (news.length || grid.length) {
      const items: B[] = []
      for (const it of (news.length ? news.find('article.widget_newsItem') : grid.find('.widget_imageGridItem')).get()) {
        const ie = $(it)
        const i = ie.find('img').first()
        const a = ie.find('a.widget_newsHeadlineLink').first().length ? ie.find('a.widget_newsHeadlineLink').first() : ie.find('a').first()
        items.push({
          image: await img(i.attr('src'), dir, i.attr('alt')),
          title: txt(ie.find('.widget_newsHeadline, .widget_textTitle').first()),
          url: fixHref(a.attr('href'), dir) || undefined,
          ...nt(a.get(0)),
          summary: txt(ie.find('p').first()) || undefined,
        })
      }
      widgets.push({ ...base, type: 'news', items })
    } else {
      const tc = we.find('.widget_content').first()
      const btn = tc.find('a.widget_textLink').first()
      const body = tc.clone()
      body.find('a.widget_textLink').closest('p').remove()
      body.find('a.widget_textLink').remove()
      body.find('.widget_textTitle').remove()
      for (const tb of body.find('table').get()) {
        for (const im of $(tb).find('img').get()) {
          const id = await img($(im).attr('src'), dir, $(im).attr('alt'))
          if (id) extras.push({ blockType: 'mediaImage', image: id, size: 'plain', align: 'none' })
        }
        if (txt($(tb))) extras.push(await dataTable(ctx, $(tb)))
        $(tb).remove()
      }
      for (const im of body.find('img').get()) {
        const id = await img($(im).attr('src'), dir, $(im).attr('alt'))
        if (id) extras.push({ blockType: 'mediaImage', image: id, size: 'plain', align: 'none', linkUrl: fixHref($(im).closest('a').attr('href'), dir) || undefined })
        $(im).closest('a').length && !txt($(im).closest('a')) ? $(im).closest('a').remove() : $(im).remove()
      }
      widgets.push({
        ...base,
        name: base.name || txt(tc.find('.widget_textTitle').first()) || undefined,
        type: 'text',
        body: richText(body.html() || '', dir),
        condensed: tc.hasClass('widget_text--condensed') || undefined,
        buttonLabel: btn.length ? txt(btn) : undefined,
        buttonUrl: btn.length ? fixHref(btn.attr('href'), dir) : undefined,
      })
    }
  }
  return [
    {
      blockType: 'widgetRegion',
      heading: txt(hd.find('span').first()) || txt(hd) || undefined,
      hideHeading: hd.hasClass('widgetRegion_heading--hidden') || undefined,
      constrain: e.hasClass('u-wrapper') || undefined,
      widgets,
    },
    ...extras,
  ]
}

async function featureRegion(ctx: Ctx, e: any): Promise<B> {
  const dir = ctx.dir
  const slides: B[] = []
  for (const s of e.find('.u-rotator_slide').get()) {
    const i = $(s).find('img').first()
    const id = await img(i.attr('src'), dir, i.attr('alt'))
    const a = $(s).find('a').first()
    if (id) slides.push({ image: id, url: fixHref(a.attr('href'), dir) || undefined, ...nt(a.get(0)), text: txt($(s).find('.u-rotator_text').first()) || undefined })
  }
  const ctas = []
  for (const it of e.find('.featureRegion_widget .cta_item').get()) ctas.push(await cta(ctx, it))
  const wn = e.find('.featureRegion_widget .widget_name').first()
  return {
    blockType: 'featureRegion',
    slides,
    widgetName: txt(wn) || undefined,
    widgetNameUrl: fixHref(wn.find('a').attr('href'), dir) || undefined,
    newsItems: e.find('.featureRegion_widget .widget_newsItem a').get().map((a: any) => ({ title: txt($(a)), url: fixHref($(a).attr('href'), dir), ...nt(a) })),
    ctas,
  }
}

/* ------------------------------------------------------------------ page */
function pageSlug(rel: string) {
  if (rel === 'index.html') return 'home'
  return rel.replace(/\/index\.html$/, '').replace(/\.html$/, '')
}

async function heroOf(ctx: Ctx, e: any): Promise<B> {
  const dir = ctx.dir
  const c = e.attr('class') || ''
  const brand = /brandHero/.test(c)
  const variant = brand ? 'brandHero' : 'sectionHero'
  const hidden = e.children('.hidden').length > 0 || /imageShim/.test(c)
  const h1 = e.find('h1').first()
  const tag = e.find(`.${variant}_text p, .hidden p`).first()
  const { inside, outside } = ctx.styleImgs
  const desk = inside.length ? inside[inside.length - 1] : outside[outside.length - 1]
  const mob = inside.length ? outside[0] : undefined
  return {
    blockType: 'interiorHero',
    variant,
    title: txt(h1.find('span').first()) || txt(h1),
    tagline: txt(tag) || undefined,
    image: await img(desk, dir),
    mobileImage: await img(mob, dir),
    overlay: /u-jumbotron--overlay/.test(c),
    hideText: hidden || undefined,
    alignment: 'left',
  }
}

async function mediaHeroOf(ctx: Ctx, e: any, hiddenTitle: string): Promise<B> {
  const dir = ctx.dir
  const iframe = e.find('.hero_video iframe').first()
  const video = e.find('.hero_video video').first()
  const { inside, outside } = ctx.styleImgs
  const url = inside.length ? inside[inside.length - 1] : outside[outside.length - 1]
  const h = e.find('.hero_heading').first()
  const ha = h.find('a').first()
  const il = e.find('a.hero_imageLink').first()
  const t = e.find('.hero_text').first()
  return {
    blockType: 'mediaHero',
    hiddenTitle: hiddenTitle || undefined,
    mediaKind: iframe.length ? 'iframe' : video.length ? 'video' : 'image',
    embedUrl: iframe.attr('src') || undefined,
    image: await img(url || e.find('img').first().attr('src'), dir),
    video: video.length ? await img(video.attr('src') || video.find('source').attr('src'), dir) : undefined,
    heading: txt(h) || undefined,
    headingUrl: fixHref(ha.attr('href'), dir) || undefined,
    text: txt(t.find('p').first()) || undefined,
    links: links($, t.find('a.hero_cta'), dir),
    imageLinkUrl: fixHref(il.attr('href'), dir) || undefined,
    pauseLabel: txt(e.find('a.hero_pause .hidden')) || 'Pause',
    overlay: /u-jumbotron--overlay/.test(e.attr('class') || ''),
  }
}

function breadcrumbsOf(nav: any, dir: string) {
  return nav
    .find('li.breadcrumb_item')
    .get()
    .map((li: any) => {
      const a = $(li).find('a').first()
      return { label: txt($(li)), url: a.length ? fixHref(a.attr('href'), dir) : undefined }
    })
}

async function convertPage(rel: string) {
  const html = fs.readFileSync(path.join(PROTO, rel), 'utf8')
  $ = cheerio.load(html)
  const dir = path.posix.dirname(rel) === '.' ? '' : path.posix.dirname(rel)
  const ctx: Ctx = { $, dir, styleImgs: parseStyles($('head style').map((_, s) => $(s).text()).get().join('\n')) }
  const content = $('#content').first()
  const layout: B[] = []
  let breadcrumbs: any[] = []
  let pendingTitle = ''
  for (const el of content.children().get()) {
    const e = $(el)
    const c = (el.attribs?.class || '') as string
    if (cls(el, 'skipLink')) continue
    if (cls(el, 'breadcrumbs')) { breadcrumbs = breadcrumbsOf(e, dir); continue }
    if (cls(el, 'sectionHero') || cls(el, 'brandHero')) { layout.push(await heroOf(ctx, e)); continue }
    if (el.tagName === 'h1' && cls(el, 'homeTitle')) { pendingTitle = txt(e); continue }
    if (cls(el, 'hero') && !cls(el, 'sectionHero')) { layout.push(await mediaHeroOf(ctx, e, pendingTitle)); pendingTitle = ''; continue }
    if (cls(el, 'mainContent') && e.children('aside').length) {
      const nav = e.find('nav.sectionNav').first()
      const well = e.find('.mainContent_well').first()
      const aside = e.children('aside').first().clone()
      aside.find('nav.sectionNav').remove()
      layout.push({
        blockType: 'sidebarPageLayout',
        sidebarTitle: txt(nav.find('.sectionNav_toggle')) || undefined,
        sidebarLinks: nav.find('.sectionNav_menu li').get().map((li: any) => {
          const a = $(li).find('a').first()
          const active = hasCls(li, /^(active|current)$/) || hasCls(a.get(0), /^(active|current)$/) || a.attr('aria-current') !== undefined || !a.length
          return { label: txt($(li)), url: fixHref(a.attr('href'), dir) || '#', isActive: active || undefined, isExternal: a.attr('target') === '_blank' || undefined }
        }),
        mainHeading: txt(well.children('.mainContent_heading').first()) || undefined,
        main: await convertChildren(ctx, well.clone().children('.mainContent_heading').remove().end()),
        sidebar: txt(aside) || aside.find('img').length ? await convertChildren(ctx, aside) : [],
      })
      continue
    }
    if (cls(el, 'fullContent')) {
      layout.push({ blockType: 'fullContent', flush: cls(el, 'mainContent--flush') || undefined, blocks: await convertChildren(ctx, e) })
      continue
    }
    if (cls(el, 'sectionHeading')) {
      const rt = richText(`<h1>${txt(e.find('h1'))}</h1>`, dir)
      if (rt) layout.push({ blockType: 'richText', content: rt })
      continue
    }
    const r = await component(ctx, el)
    if (r === null) {
      const rt = richText($.html(el), dir)
      if (rt) layout.push({ blockType: 'richText', content: rt })
    } else layout.push(...r)
  }
  const title = clean($('title').first().text()).replace(/\s*\|\s*University of South Florida\s*$/i, '') || pageSlug(rel)
  const desc = clean($('meta[name="Description"], meta[name="description"]').first().attr('content'))
  return { title, slug: pageSlug(rel), metaDescription: desc || undefined, breadcrumbs, layout, ctx }
}

/* ------------------------------------------------------------------ home */
async function convertHome() {
  const rel = 'index.html'
  $ = cheerio.load(fs.readFileSync(path.join(PROTO, rel), 'utf8'))
  const dir = ''
  const L = (els: any) => links($, els, dir)
  const layout: B[] = []
  const c = $('#content')
  // hero
  const hero = c.find('#hero')
  const v = hero.find('video').first()
  const sec = hero.find('.hero__links a').get()
  layout.push({
    blockType: 'heroBanner',
    badge: txt(hero.find('.hero__heading')),
    subheadline: txt(hero.find('.hero__text')),
    video: await img(v.find('source').attr('src') || v.attr('src'), dir),
    mediaType: 'video',
    poster: await img(v.attr('poster'), dir),
    videoDescription: txt(hero.find('span.u-hidden').first()),
    primaryButtonText: txt($(sec[0]).find('.arrow-link__text')) || txt($(sec[0])),
    primaryButtonUrl: fixHref($(sec[0]).attr('href'), dir),
    secondaryButtonText: sec[1] ? txt($(sec[1])) : undefined,
    secondaryButtonUrl: sec[1] ? fixHref($(sec[1]).attr('href'), dir) : undefined,
    playLabel: hero.find('#hero-play-pause').attr('aria-label') || 'Play video',
    pauseLabel: 'Pause video',
  })
  // audience gateway
  const ag = c.find('.audience-gateway')
  const nojs = ag.find('.audience-gateway--no-js')
  layout.push({
    blockType: 'audienceGateway',
    title: txt(ag.find('label[for=audience-select]')),
    buttonLabel: clean(ag.find('#audience-gateway-button .button__content > span').first().contents().filter((_, n: any) => n.type === 'text').text()) || 'Get Info',
    buttonSrPrefix: 'for',
    options: nojs.find('li a').get().map((a) => ({ label: txt($(a)), url: fixHref($(a).attr('href'), dir) })),
  })
  const sections = c.children('.section').get()
  const bg = async (s: any) => {
    const u = urlsIn($(s).attr('style') || '')[0]
    return u ? await img(u, dir) : undefined
  }
  for (const s of sections) {
    const e = $(s)
    const cl = (s.attribs.class || '') as string
    const heading = txt(e.find('.section__heading').first())
    if (e.find('.card-group--featured').length) {
      const a = e.find('.section__link a.arrow-link').first()
      const cards = []
      for (const cd of e.find('.card').get()) {
        const i = $(cd).find('.card__image img').first()
        const ca = $(cd).find('a.card__link').first()
        cards.push({ title: txt(ca), category: txt($(cd).find('.card__category')), image: await img(i.attr('src'), dir, i.attr('alt')), url: fixHref(ca.attr('href'), dir), isExternal: ca.attr('target') === '_blank' || undefined })
      }
      layout.push({ blockType: 'featuredNews', heading, viewAllText: txt(a.find('.arrow-link__text')), viewAllUrl: fixHref(a.attr('href'), dir), cards })
    } else if (e.find('.card-group').length) {
      const cards = []
      for (const cd of e.find('.card').get()) {
        const i = $(cd).find('.card__image img').first()
        const ca = $(cd).find('a.card__link').first()
        cards.push({ badge: txt($(cd).find('.card__category')) || undefined, title: txt(ca), excerpt: txt($(cd).find('.card__description')), image: await img(i.attr('src'), dir, i.attr('alt')), linkUrl: fixHref(ca.attr('href'), dir), ...nt(ca.get(0)) })
      }
      layout.push({ blockType: 'trendingHighlights', heading, cards })
    } else if (e.find('.stat-group').length) {
      layout.push({ blockType: 'statsCounter', stats: e.find('.stat').get().map((st) => ({ value: txt($(st).find('.stat__value')), label: txt($(st).find('.stat__text')) })) })
    } else if (e.find('.video-grid').length) {
      const cards = []
      for (const it of e.find('.video-grid__item').get()) {
        const i = $(it).find('img').first()
        const a = $(it).find('a.dialog-button').first()
        const ifr = $(it).find('iframe').attr('src')
        const btnTxt = txt($(it).find('.video-grid__title, .video-grid__text, .video-grid__label').first())
        cards.push({ title: btnTxt || clean(i.attr('alt')), image: await img(i.attr('src'), dir, i.attr('alt')), videoUrl: ifr || a.attr('href') })
      }
      const ln = e.find('.section__link a').first()
      layout.push({
        blockType: 'liveLife', heading, subtitle: txt(e.find('.section__lead')) || undefined, cards,
        buttonText: ln.length ? txt(ln) : undefined, buttonUrl: ln.length ? fixHref(ln.attr('href'), dir) : undefined,
        closeLabel: e.find('.dialog-button-close').first().attr('aria-label') || 'Close',
        backgroundImage: await bg(s),
      })
    } else if (e.find('.image-grid').length) {
      const images = []
      for (const i of e.find('.image-grid__item img').get()) { const id = await img($(i).attr('src'), dir, $(i).attr('alt')); if (id) images.push({ image: id }) }
      layout.push({ blockType: 'oneUsf', heading, quote: txt(e.find('.section__description p').first()), images, links: L(e.find('.section__cta a')) })
    } else if (/section--events/.test(cl)) {
      const ctaA = e.find('.section__cta a').get()
      layout.push({
        blockType: 'eventsFeed', heading,
        viewAllText: ctaA[0] ? txt($(ctaA[0])) : undefined, viewAllUrl: ctaA[0] ? fixHref($(ctaA[0]).attr('href'), dir) : undefined,
        links: L($(ctaA.slice(1))),
        manualEvents: e.find('.calendar-feed__item').get().map((it) => ({
          title: txt($(it).find('.calendar-feed__title')), dateString: txt($(it).find('.calendar-feed__date')),
          timeString: txt($(it).find('.calendar-feed__time')) || undefined, url: fixHref($(it).find('a').attr('href'), dir),
        })),
        backgroundImage: await bg(s),
      })
    } else if (e.find('.section__media-image').length && e.find('.chevrons-list').length && /Built|Future/.test(heading)) {
      const i = e.find('.section__media-image').first()
      layout.push({ blockType: 'builtForFuture', headline: heading, body: txt(e.find('.section__description p')), image: await img(i.attr('src'), dir, i.attr('alt')), links: L(e.find('.chevrons-list a')) })
    } else if (e.find('.section__media-image').length) {
      const i = e.find('.section__media-image').first()
      layout.push({ blockType: 'momentStartsNow', headline: heading, subtitle: txt(e.find('.section__description').first()) || undefined, image: await img(i.attr('src'), dir, i.attr('alt')), socialLinks: L(e.find('.chevrons-list a')) })
    } else log('  ! unmapped home section', cl)
  }
  return { title: 'Home', slug: 'home', metaDescription: clean($('meta[name="Description"], meta[name="description"]').attr('content')) || undefined, breadcrumbs: [], layout }
}

/* ------------------------------------------------------------------ news */
const monthDate = (s: string) => {
  const d = new Date(clean(s) + ' UTC')
  return isNaN(+d) ? undefined : d.toISOString()
}

async function newsContent(body: any, dir: string) {
  // flatten into html runs + upload nodes, keeping order
  const parts: ({ html: string } | { upload: number })[] = []
  const run: string[] = []
  const flush = () => { if (run.length) parts.push({ html: run.join('') }); run.length = 0 }
  const walk = async (nodes: any[]) => {
    for (const n of nodes) {
      if (n.type === 'text') { if (clean(n.data)) run.push(n.data); continue }
      if (n.type !== 'tag') continue
      const e = $(n)
      if (n.tagName === 'img') {
        const id = await img(e.attr('src'), dir, e.attr('alt')); if (id) { flush(); parts.push({ upload: id }) }
      } else if (hasCls(n, /^snippetMedia|^snippetImageGrid|^snippetGrid|^snippetImageGrid_item|^u-flexItem/) || e.find('img').length) {
        await walk(e.contents().get())
      } else if (cls(n, 'snippetMedia_caption')) {
        run.push(`<p><em>${e.text()}</em></p>`)
      } else if (n.tagName === 'p' && e.find('img').length) {
        flush()
        await walk(e.contents().get())
      } else if (cls(n, 'media-caption')) run.push(`<p><em>${e.text()}</em></p>`)
      else run.push($.html(n))
    }
  }
  await walk(body.contents().get())
  flush()
  let root: any = null
  for (const p of parts) {
    if ('upload' in p) {
      root ??= lexical('<p>x</p>')
      root.root.children.push({ type: 'upload', version: 3, relationTo: 'media', value: p.upload, fields: null, format: '', id: String(Math.random()).slice(2) })
    } else {
      const st = richText(p.html, dir)
      if (!st) continue
      if (!root) root = st
      else root.root.children.push(...st.root.children)
    }
  }
  if (root) root.root.children = root.root.children.filter((c: any) => !(c.type === 'paragraph' && c.children?.length === 1 && c.children[0].text === 'x'))
  return root
}

async function importNews() {
  const dir = 'news/2026'
  const listing = cheerio.load(fs.readFileSync(path.join(PROTO, 'news/listing.html'), 'utf8'))
  const listed = new Map<string, any>()
  listing('.newsItem').each((_, it) => {
    const a = listing(it).find('.newsItem_headline a')
    const href = a.attr('href') || ''
    listed.set(href, {
      title: clean(a.text()), href,
      external: /^https?:/.test(href),
      excerpt: clean(listing(it).find('.newsItem_summary').text()),
      date: monthDate(listing(it).find('.newsItem_date').text()),
      category: clean(listing(it).find('.newsItem_category').text()),
      imgSrc: listing(it).find('.newsItem_imageLink img').attr('src'),
      alt: listing(it).find('.newsItem_imageLink img').attr('alt'),
    })
  })
  const upsert = async (slug: string, data: B) => {
    const ex = await payload.find({ collection: 'news', where: { slug: { equals: slug } }, limit: 1, depth: 0 })
    if (ex.docs[0]) await payload.update({ collection: 'news', id: ex.docs[0].id, data: data as any, depth: 0 })
    else await payload.create({ collection: 'news', data: { slug, ...data } as any, depth: 0 })
  }
  let n = 0
  for (const f of fs.readdirSync(path.join(PROTO, dir)).filter((x) => x.endsWith('.html'))) {
    $ = cheerio.load(fs.readFileSync(path.join(PROTO, dir, f), 'utf8'))
    const slug = f.replace(/\.html$/, '')
    const li = [...listed.values()].find((l) => l.href.endsWith('/' + f))
    const hero = $('.articleHero')
    const heroImg = hero.find('img').first()
    const frame = hero.find('iframe').first()
    const cats = txt($('.article-category'))
    await upsert(slug, {
      title: txt($('h1#content-title')),
      category: cats || li?.category || undefined,
      publishedAt: monthDate(txt($('.article-publish-date'))) || li?.date,
      tags: $('.newsFooter a.article-tag-link').map((_, a) => txt($(a))).get().join(', ') || undefined,
      author: txt($('.article-author')).replace(/^By\s+/i, '') || undefined,
      featuredImage: heroImg.length ? await img(heroImg.attr('src'), dir, heroImg.attr('alt')) : li?.imgSrc ? await img(li.imgSrc, 'news', li.alt) : undefined,
      listingImage: li?.imgSrc ? await img(li.imgSrc, 'news', li.alt) : undefined,
      heroVideoUrl: frame.attr('src') || undefined,
      heroCaption: txt(hero.find('.article-hero-caption')) || undefined,
      excerpt: li?.excerpt || clean($('meta[name="Description"], meta[name="description"]').attr('content')) || undefined,
      content: await newsContent($('.article-body').first(), dir),
      status: 'published',
    })
    n++
  }
  // listing entries that point off-site
  listing('.newsItem').each(() => {})
  for (const l of listed.values()) {
    if (!l.external) continue
    $ = listing
    const slug = l.href.replace(/[?#].*$/, '').replace(/\/$/, '').split('/').pop()!.replace(/\.aspx$/, '')
    await upsert(slug, {
      title: l.title, category: l.category || undefined, publishedAt: l.date, excerpt: l.excerpt || undefined,
      externalUrl: l.href, featuredImage: await img(l.imgSrc, 'news', l.alt), status: 'published',
    })
    n++
  }
  log(`news: ${n} upserted`)
}

/* ------------------------------------------------------------------ globals */
/** News listing heading + the article-footer widgets shared by all articles (taken from the first article). */
async function newsSettings() {
  const l = cheerio.load(fs.readFileSync(path.join(PROTO, 'news/listing.html'), 'utf8'))
  const first = fs.readdirSync(path.join(PROTO, 'news/2026'))[0]
  const a = cheerio.load(fs.readFileSync(path.join(PROTO, 'news/2026', first), 'utf8'))
  const widget = (name: string) => a('.newsFooter .newsWidget').filter((_, w) => txt(a(w).find('.newsWidget_heading')) === name)
  const arch = widget('News Archive')
  const itn = widget('USF in the News')
  return {
    heading: txt(l('h1#content-title')),
    returnLabel: txt(a('a.article-return-to-listing')),
    archiveText: txt(arch.find('p.newsWidget_text')),
    archiveYears: arch.find('li a').get().map((x) => ({ label: txt(a(x)), url: fixHref(a(x).attr('href'), 'news/2026') })),
    inTheNewsHeading: txt(itn.find('.newsWidget_heading')),
    inTheNews: itn.find('.newsItem').get().map((x) => ({ title: txt(a(x).find('a')), url: a(x).find('a').attr('href'), date: txt(a(x).find('.newsItem_date')) })),
    inTheNewsMoreLabel: txt(itn.find('a.more-usf-itn-link')),
    inTheNewsMoreUrl: itn.find('a.more-usf-itn-link').attr('href'),
  }
}

async function importGlobals() {
  const L = (c: cheerio.CheerioAPI, els: any, dir = '') => links(c, els, dir)
  // header
  const h = cheerio.load(fs.readFileSync(path.join(PROTO, 'components/shared/header.html'), 'utf8'))
  $ = h
  const logoSvg = h('.header__global-logo svg').first()
  const logoId = await svgMedia(logoSvg.get(0), h, 'usf-logo.svg', 'University of South Florida')
  const tag = txt(h('.header__global-logo .u-hidden').first()).replace(/^University of South Florida\s*-\s*/, '')
  const utilLinks = h('.header__utilities-list-item')
  const navItems = h('.header__nav-list > li.header__nav-list-item').get().map((li) => {
    const a = h(li).children('a, .header__nav-link').first()
    return {
      label: txt(h(li).find('.header__nav-link-text span').first()) || txt(a),
      url: fixHref(a.attr('href'), '') || '#',
      ...nt(a.get(0)),
      subItems: h(li).find('.header__nav-menu ul li a').get().map((s) => ({ label: txt(h(s)), url: fixHref(h(s).attr('href'), '') || '#', ...nt(s) })),
    }
  })
  const searchForm = h('#header-search-content form').first()
  const ctaButtons = h('a.header__utilities-link.button').get().map((a) => ({
    label: txt(h(a)), url: fixHref(h(a).attr('href'), '') || '#', ...nt(a),
    variant: h(a).hasClass('button--primary') ? 'primary' : 'secondary',
    icon: h(a).find('.lock-icon,[class*=lock]').length ? 'lock' : h(a).find('[class*=chevron]').length ? 'chevron' : 'none',
  }))
  const give = h('.header__utilities-list-item > a.header__utilities-link').filter((_, a) => !h(a).hasClass('button') && /give/i.test(txt(h(a)))).first()
  await payload.updateGlobal({
    slug: 'header',
    data: {
      universityName: 'University of South Florida',
      anniversaryLogoTag: tag || undefined,
      customLogo: logoId,
      skipLinkText: txt(h('.skip-link').first()),
      infoForLabel: txt(h('#header-info-button .header__utilities-link-text span').first()),
      quickAudienceLinks: L(h, h('#header-info-content li a')),
      quickLinksLabel: txt(h('#header-quick-links-button span').first()),
      quickLinks: L(h, h('#header-quick-links-content li a')),
      giveLabel: txt(give) || 'Give',
      giveUrl: give.attr('href') || 'https://giving.usf.edu/',
      searchActionUrl: searchForm.attr('action')?.replace(/#$/, ''),
      searchQueryParam: searchForm.find('input[type=text]').attr('name'),
      searchPlaceholder: searchForm.find('input[type=text]').attr('placeholder'),
      ctaButtons,
      mainNavItems: navItems,
    } as any,
  })
  log(`header: ${navItems.length} nav items, ${ctaButtons.length} buttons`)

  // footer
  const f = cheerio.load(fs.readFileSync(path.join(PROTO, 'components/shared/footer.html'), 'utf8'))
  $ = f
  const footLogo = await svgMedia(f('.footer__logo svg').get(0), f, 'usf-footer-logo.svg', 'University of South Florida')
  const addr = f('.footer__address p').first().clone()
  addr.find('br').replaceWith('\n')
  const lines = addr.text().split('\n').map(clean).filter(Boolean)
  const phone = lines[lines.length - 1]
  const platforms = ['facebook', 'x', 'youtube', 'linkedin', 'instagram']
  const mail = f('a.footer__details-email')
  const p2 = f('.footer__details p').eq(1)
  await payload.updateGlobal({
    slug: 'footer',
    data: {
      universityName: txt(f('.footer__content > a .u-hidden').first()) || 'University of South Florida',
      logo: footLogo,
      address: lines.slice(0, -1).join('\n'),
      phone,
      connectLabel: txt(f('.footer__social > p')),
      socialLinks: f('.footer__social-list li a').get().map((a) => ({
        platform: platforms.find((p) => f(a).find(`.footer__social-icon--${p}`).length) || 'facebook', url: f(a).attr('href'),
      })),
      navLinks: L(f, f('.footer__nav-list li a')),
      copyrightNotice: clean(f('.footer__details p').first().text()).replace(/^Copyright\s*©?\s*/i, 'Copyright © '),
      maintainedByPrefix: clean(p2.clone().children().remove().end().text()).replace(/\.$/, ''),
      maintainedByLabel: txt(mail),
      maintainedByEmail: (mail.attr('href') || '').replace(/^mailto:/, ''),
      legalLinks: L(f, f('.footer__details-list li a')),
    } as any,
  })
  log('footer done')

  // alerts
  await payload.updateGlobal({
    slug: 'alerts',
    data: {
      emergencyActive: false,
      emergencyLabel: 'Emergency',
      emergencyLink: 'https://www.usf.edu/usfalerts',
      emergencyLinkLabel: 'usf.edu/usfalerts',
      secondaryActive: false,
    } as any,
  })

  // site settings
  const home = cheerio.load(fs.readFileSync(path.join(PROTO, 'index.html'), 'utf8'))
  const fav = await uploadFile(path.join(ROOT, 'public/favicon.ico'), 'favicon.ico', 'USF favicon').catch(() => null)
  await payload.updateGlobal({
    slug: 'site-settings',
    data: {
      siteTitle: clean(home('title').first().text()),
      metaDescription: clean(home('meta[name="Description"], meta[name="description"]').attr('content')),
      keywords: clean(home('meta[name="Keywords"], meta[name="keywords"]').attr('content')) || undefined,
      logo: logoId,
      favicon: fav || undefined,
      newsListing: await newsSettings(),
    } as any,
  })
  log('alerts + site-settings done')
}

/* ------------------------------------------------------------------ main */
function listPages(dir = ''): string[] {
  const out: string[] = []
  for (const name of fs.readdirSync(path.join(PROTO, dir))) {
    const rel = dir ? `${dir}/${name}` : name
    if (['components', 'layouts', 'assets'].includes(rel)) continue
    if (fs.statSync(path.join(PROTO, rel)).isDirectory()) out.push(...listPages(rel))
    else if (rel.endsWith('.html')) out.push(rel)
  }
  return out
}

async function ensureAdmin() {
  const u = await payload.find({ collection: 'users', limit: 1, depth: 0 })
  if (u.totalDocs === 0) {
    await payload.create({
      collection: 'users',
      data: { email: 'admin@usf.edu', password: 'AdminPassword2026!', name: 'USF Site Administrator', role: 'admin' },
    })
    log('Created initial admin user admin@usf.edu (change the default password).')
  }
}

async function upsertPage(p: B) {
  const { ctx: _c, ...data } = p
  const ex = await payload.find({ collection: 'pages', where: { slug: { equals: p.slug } }, limit: 1, depth: 0 })
  try {
    if (ex.docs[0]) await payload.update({ collection: 'pages', id: ex.docs[0].id, data: data as any, depth: 0 })
    else await payload.create({ collection: 'pages', data: data as any, depth: 0 })
  } catch (err: any) {
    log('  ✗ FAILED', p.slug, err.message, JSON.stringify(err.data?.errors || err.data || '').slice(0, 600))
    throw err
  }
}

/**
 * Inline <style> rules found in prototype pages (not the hero background-image rules, which live in the
 * hero blocks) are appended, de-duplicated, to a static stylesheet the layout already loads.
 */
function syncInlineCss(rels: string[]) {
  const splitRules = (css: string): string[] => {
    const out: string[] = []
    let depth = 0
    let start = 0
    css = css.replace(/\/\*[\s\S]*?\*\//g, '')
    for (let i = 0; i < css.length; i++) {
      if (css[i] === '{') depth++
      else if (css[i] === '}' && --depth === 0) {
        out.push(css.slice(start, i + 1).trim())
        start = i + 1
      }
    }
    return out
  }
  const keep = (rule: string) => !/url\(/.test(rule) && !/^[^{]*\{\s*background\s*:\s*none\s*;?\s*\}$/.test(rule) && !/hero--image_warning/.test(rule)
  // every rule is scoped to its page: "#content[data-page=slug] ..." (BlockRenderer sets data-page)
  const scope = (rule: string, slug: string) => {
    const i = rule.indexOf('{')
    const sels: string[] = []
    let depth = 0
    let cur = ''
    for (const ch of rule.slice(0, i)) {
      if (ch === ',' && depth === 0) { sels.push(cur); cur = '' } else { cur += ch; if ('(['.includes(ch)) depth++; if (')]'.includes(ch)) depth-- }
    }
    sels.push(cur)
    const pre = `#content[data-page="${slug}"]`
    return sels.map((s) => (s.trim().startsWith('#content') ? pre + s.trim().slice(8) : `${pre} ${s.trim()}`)).join(', ') + ' ' + rule.slice(i)
  }
  const seen = new Set<string>()
  const rules: string[] = []
  for (const rel of rels) {
    const slug = pageSlug(rel)
    const $p = cheerio.load(fs.readFileSync(path.join(PROTO, rel), 'utf8'))
    $p('head style, #content style').each((_, s) => {
      for (const r of splitRules($p(s).text())) {
        const media = r.match(/^(@media[^{]*)\{([\s\S]*)\}$/)
        const out = media ? splitRules(media[2]).filter(keep) : keep(r) ? [r] : []
        if (!out.length) continue
        const text = media ? `${media[1].trim()} {\n${out.map((o) => scope(o, slug)).join('\n')}\n}` : scope(out[0], slug)
        const key = text.replace(/\s+/g, ' ')
        if (!seen.has(key)) {
          seen.add(key)
          rules.push(text.replace(/^\s+/gm, ''))
        }
      }
    })
  }
  const file = path.join(ROOT, 'public/assets/css/legacy-secondary.css')
  const start = '/* proto-inline:start (generated by npm run import:proto) */'
  const end = '/* proto-inline:end */'
  let css = fs.readFileSync(file, 'utf8')
  const a = css.indexOf(start)
  if (a >= 0) css = css.slice(0, a).trimEnd() + '\n'
  fs.writeFileSync(file, `${css.trimEnd()}\n\n${start}\n${rules.join('\n')}\n${end}\n`)
  log(`inline css: ${rules.length} rules synced to legacy-secondary.css`)
}

await ensureAdmin()
if (!only) await importGlobals()
const files = listPages().filter((f) => !f.startsWith('news/') && (!only || f === only))
let count = 0
for (const rel of files) {
  const page = rel === 'index.html' ? await convertHome() : await convertPage(rel)
  await upsertPage(page)
  count++
  log(`page ${page.slug}: ${page.layout.length} blocks`)
}
if (!only) await importNews()
if (!only) syncInlineCss([...files, ...fs.readdirSync(path.join(PROTO, 'news/2026')).map((f) => `news/2026/${f}`)])
if (!only) {
  // pages that no longer exist in the prototype are removed (placeholders from the old seed)
  const slugs = new Set(files.map(pageSlug))
  const all = await payload.find({ collection: 'pages', limit: 1000, depth: 0, pagination: false })
  for (const d of all.docs) if (!slugs.has((d as any).slug)) { await payload.delete({ collection: 'pages', id: d.id }); log('removed stale page', (d as any).slug) }
}
const m = await payload.count({ collection: 'media' })
log(`done: ${count} pages, media total ${m.totalDocs}`)
process.exit(0)
