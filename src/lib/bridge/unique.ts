/**
 * Template 4 (Unique) adapter: `uq-pages.layout` blocks ⇄ canonical sections.
 * Field names follow src/blocks/ox/*.ts; output blocks are what src/components/ox/blocks/*.tsx read.
 *
 * Nesting (mirrors src/blocks/ox/layout.ts): level 0 = page, level 1 = inside uqColumns (no heroes,
 * no columns), level 2 = inside an uqTabs panel (no tabs either).
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { UQ_ICONS } from '../../blocks/unique/shared'
import { hasContent, heading, joinRich, linkNode, list, paragraph, plainText, portableRich, rich, richFromText, sectionsToRich, textNode } from './rich'
import type { Card, EventItem, Link, NavLink, Section } from './types'
import { a, defined, id, link, links, m, s } from './util'

const headOf = (b: any) => ({ title: s(b?.head?.title), intro: s(b?.head?.intro), link: link(b?.head?.link?.label, b?.head?.link?.url, b?.head?.link?.newTab) })

/* ============================================================================================
 * OX → sections
 * ========================================================================================== */
export function uqToSections(blocks: unknown): Section[] {
  return a(blocks).flatMap((b) => uqBlock(b))
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const monthFull = (abbr: string) => MONTHS.find((x) => x.toLowerCase().startsWith(abbr.toLowerCase().slice(0, 3))) || abbr

function uqBlock(b: any): Section[] {
  if (!b || typeof b !== 'object') return []
  const head = headOf(b)
  /** prepend the section head as a heading for kinds without a title slot */
  const withHead = (secs: Section[]): Section[] => [...(head.title ? [{ kind: 'heading', text: head.title } as Section] : []), ...secs]
  switch (b.blockType) {
    /* heroes */
    case 'uqHero': {
      const news = b.source === 'news' && b.newsItem && typeof b.newsItem === 'object' ? b.newsItem : null
      const btn = link(b.button?.label || (news ? 'Read the full story' : ''), b.button?.url || (news?.slug ? `/news/${news.slug}` : ''), b.button?.newTab)
      const mt = s(b.mediaType) || 'image'
      const out: Section[] = [
        {
          kind: 'hero',
          style: 'feature',
          title: news ? s(news.title) : s(b.title),
          text: news ? s(news.excerpt) : s(b.text),
          image: m(b.image) || m(news?.featuredImage),
          mobileImage: mt === 'image' ? m(b.mobileImage) : undefined,
          video: mt === 'video' ? m(b.videoFile) || (s(b.videoUrl) ? { url: s(b.videoUrl) } : undefined) : undefined,
          embedUrl: mt === 'external_video' ? s(b.embedUrl) || undefined : undefined,
          slides:
            mt === 'carousel'
              ? a(b.carouselSlides)
                  .filter((sl: any) => m(sl?.slideImage))
                  .map((sl: any) => ({ image: m(sl.slideImage), heading: s(sl.slideTitle) || undefined, text: s(sl.slideCaption) || undefined }))
              : undefined,
          srTitle: s(b.srTitle) && s(b.srTitle) !== 'University Name' ? s(b.srTitle) : undefined,
          buttons: defined([btn]),
        },
      ]
      const tiles = a(b.tiles).filter((t: any) => s(t.title))
      if (tiles.length) out.push({ kind: 'cards', style: 'tiles', items: tiles.map((t: any) => ({ title: s(t.title), image: m(t.image), url: s(t.url) || undefined, newTab: Boolean(t.newTab) })) })
      return out
    }
    case 'uqPageHero':
      return [{ kind: 'hero', style: 'page', title: s(b.title), text: plainText(b.intro), image: m(b.image) }]
    case 'uqSplitHero':
      return [{ kind: 'hero', style: 'split', title: s(b.title), text: plainText(b.intro), image: m(b.image), buttons: links(b.buttons) }]

    /* content */
    case 'uqRichText':
      return hasContent(b.body) || head.title ? [{ kind: 'prose', title: head.title || undefined, body: joinRich(richFromText(head.intro), portableRich(b.body, 'unique')), buttons: defined([head.link]) }] : []
    case 'uqHeading':
      return s(b.text) ? [{ kind: 'heading', text: s(b.text), level: b.level === 'h3' || b.level === 'h4' ? 'h3' : 'h2', anchor: s(b.sec?.anchor) || undefined }] : []
    case 'uqGateway':
      return a(b.options).some((o: any) => s(o?.url)) ? [{ kind: 'select', title: s(b.title) || undefined, buttonLabel: s(b.buttonLabel) || undefined, options: links(b.options) }] : []
    case 'uqFigure':
      return m(b.image) ? [{ kind: 'image', image: m(b.image), caption: s(b.caption) || s(b.image?.caption) || undefined, url: s(b.link?.url) || undefined }] : []
    case 'uqQuote':
      return s(b.quote) ? [{ kind: 'quote', text: s(b.quote), cite: s(b.cite), feature: b.variant === 'feature' }] : []
    case 'uqStats':
      return [{ kind: 'stats', title: head.title, intro: head.intro, items: a(b.items).filter((x: any) => s(x.value)).map((x: any) => ({ value: `${s(x.prefix)}${s(x.value)}${s(x.suffix)}`, label: s(x.label), note: s(x.source) || undefined })) }]
    case 'uqKeyFacts':
      return [{ kind: 'stats', title: head.title || undefined, items: a(b.items).filter((x: any) => s(x.value)).map((x: any) => ({ value: s(x.value), label: s(x.label), note: s(x.note) || undefined })) }]
    case 'uqNotice':
      return [{ kind: 'notice', title: s(b.title), body: richFromText(b.text), tone: ['warning', 'error', 'success'].includes(b.variant) ? b.variant : 'info' }]
    case 'uqVideo':
      return [
        {
          kind: 'video',
          title: s(b.sideTitle) || head.title,
          text: plainText(b.sideBody) || head.intro,
          poster: m(b.poster),
          embedUrl: b.sourceType === 'file' ? undefined : s(b.embedUrl) || undefined,
          file: b.sourceType === 'file' ? m(b.file) : undefined,
          caption: s(b.caption),
        },
      ]
    case 'uqTable':
      return withHead([
        {
          kind: 'table',
          caption: s(b.caption),
          columns: a(b.columns).map((c: any) => s(c?.text)),
          rows: a(b.rows).map((r: any) => a(r?.cells).map((c: any) => ({ text: s(c?.text), url: s(c?.url) || undefined }))),
          rowHeaders: b.rowHeaders !== false,
        },
      ])
    case 'uqTextSplit':
      return [{ kind: 'prose', title: s(b.title), body: portableRich(b.body, 'unique'), buttons: links(b.buttons) }]
    case 'uqFeature':
      return [
        {
          kind: 'feature',
          title: s(b.title),
          body: joinRich(portableRich(b.body, 'unique'), richFromText(a(b.contact).map((c: any) => s(c?.text)).filter(Boolean).join('\n'))),
          image: m(b.image),
          imageSide: b.reverse ? 'right' : 'left',
          link: link(b.cta?.label, b.cta?.url, b.cta?.newTab),
          links: links(b.links),
          dark: b.theme !== 'light',
        },
      ]
    case 'uqCtaBand':
      return [{ kind: 'cta', title: s(b.title), text: s(b.text), button: link(b.button?.label, b.button?.url, b.button?.newTab), dark: b.theme !== 'light' }]
    case 'uqSearchBand':
    case 'uqSearchResults':
    case 'uqContactForm':
      // site-search / form / share widgets have no content to carry over
      return []

    /* lists */
    case 'uqTiles':
      return [{ kind: 'cards', style: 'tiles', title: head.title, intro: head.intro, link: head.link, items: a(b.items).filter((t: any) => s(t.title)).map((t: any) => ({ title: s(t.title), image: m(t.image), url: s(t.url) || undefined, newTab: Boolean(t.newTab) })) }]
    case 'uqCardGrid': {
      if (b.source === 'news') return [{ kind: 'news', title: head.title, intro: head.intro, link: head.link, limit: Number(b.limit) || 4, category: s(b.category) || undefined }]
      if (b.source === 'events') return [{ kind: 'events', title: head.title, intro: head.intro, link: head.link, limit: Number(b.limit) || 4 }]
      const items: Card[] = a(b.items)
        .filter((c: any) => s(c.title))
        .map((c: any) => ({
          title: s(c.title),
          text: s(c.text),
          kicker: s(c.kicker) || s(a(c.tags)[0]?.label) || undefined,
          role: s(c.role) || undefined,
          image: m(c.image),
          url: s(c.url) || undefined,
          newTab: Boolean(c.newTab),
          video: c.play ? s(c.url) || undefined : undefined,
        }))
      return [{ kind: 'cards', style: b.variant === 'person' ? 'person' : items.some((c) => c.image) ? 'teaser' : 'text', title: head.title, intro: head.intro, link: head.link, columns: ['2', '3', '4'].includes(b.columns) ? b.columns : undefined, items }]
    }
    case 'uqCarousel':
      if (b.source === 'news') return [{ kind: 'news', title: head.title, intro: head.intro, link: head.link, limit: Number(b.limit) || 8 }]
      return [{ kind: 'cards', title: head.title, intro: head.intro, link: head.link, items: a(b.items).filter((c: any) => s(c.title)).map((c: any) => ({ title: s(c.title), kicker: s(c.kicker), image: m(c.image), url: s(c.url) || undefined, newTab: Boolean(c.newTab) })) }]
    case 'uqLinkGrid':
      return [{ kind: 'links', style: 'grid', title: s(b.title), items: links(b.links) }]
    case 'uqLinkList':
      return [
        {
          kind: 'links',
          title: s(b.title),
          items: a(b.items)
            .map((it: any) => link([s(it.label), s(it.em)].filter(Boolean).join(' ') + s(it.suffix), it.url, it.newTab))
            .filter(Boolean) as Link[],
          more: link(b.more?.label, b.more?.url, b.more?.newTab),
        },
      ]
    case 'uqNewsList':
      if (b.source !== 'manual') return [{ kind: 'news', title: head.title, intro: head.intro, link: head.link, limit: Number(b.limit) || 5, category: s(b.category) || undefined }]
      return [{ kind: 'news', title: head.title, intro: head.intro, link: head.link, items: a(b.items).filter((c: any) => s(c.title)).map((c: any) => ({ title: s(c.title), text: s(c.text), image: m(c.image), url: s(c.url) || undefined, kicker: s(a(c.tags)[0]?.label) || undefined })) }]
    case 'uqEventList': {
      if (b.source !== 'manual') return [{ kind: 'events', title: head.title, intro: head.intro, link: head.link, limit: Number(b.limit) || 6, past: b.source === 'past' }]
      const items: EventItem[] = a(b.items)
        .filter((e: any) => s(e.title))
        .map((e: any) => {
          const meta = a(e.meta)
          const byIcon = (icon: string) => s(meta.find((x: any) => x?.icon === icon)?.text) || undefined
          return {
            title: s(e.title),
            url: s(e.url) || undefined,
            day: s(e.day),
            month: s(e.month),
            monthFull: monthFull(s(e.month)),
            date: byIcon('calendar'),
            time: byIcon('clock'),
            place: byIcon('map-pin'),
            text: s(e.text),
            image: m(e.image),
          }
        })
      return [{ kind: 'events', title: head.title, intro: head.intro, link: head.link, items }]
    }
    case 'uqAzIndex':
      return a(b.groups).map((g: any): Section => ({ kind: 'links', style: 'grid', title: s(g.letter), items: links(g.links) }))
    case 'uqGallery':
      return [{ kind: 'gallery', title: head.title, intro: head.intro, items: a(b.items).filter((it: any) => m(it.image)).map((it: any) => ({ image: m(it.large) || m(it.image), caption: s(it.caption) || undefined, url: s(it.videoUrl) || undefined })) }]
    case 'uqContactCards':
      return [{ kind: 'contacts', title: head.title, intro: head.intro, items: a(b.items).filter((c: any) => s(c.title)).map((c: any) => ({ title: s(c.title), value: s(c.value), url: s(c.valueUrl) || undefined, text: s(c.text), icon: s(c.icon) || undefined })) }]
    case 'uqProfile':
      return [
        {
          kind: 'profile',
          name: s(b.name),
          role: s(b.role),
          image: m(b.image),
          bio: portableRich(b.bio, 'unique'),
          tags: a(b.tags).map((t: any) => s(t?.label)).filter(Boolean),
          contact: a(b.contact).map((c: any) => ({ label: s(c?.text), url: s(c?.url) || undefined })).filter((c) => c.label),
          buttons: links(b.buttons),
        },
      ]

    /* interactive + layout */
    case 'uqAccordion':
      return [
        {
          kind: 'accordion',
          title: s(b.title) || head.title || undefined,
          intro: portableRich(b.intro, 'unique'),
          items: a(b.items).filter((it: any) => s(it.heading)).map((it: any) => ({ title: s(it.heading), open: Boolean(it.openByDefault), body: portableRich(it.content, 'unique') })),
        },
      ]
    case 'uqTabs':
      return [{ kind: 'tabs', title: head.title || undefined, items: a(b.items).filter((t: any) => s(t.label)).map((t: any) => ({ label: s(t.label), body: portableRich(t.content, 'unique'), children: uqToSections(t.blocks) })) }]
    case 'uqSidenav':
      return [{ kind: 'links', title: s(b.sectionTitle), items: sidenavLinks(b).flatMap((l) => [l, ...(l.children || [])]) }]
    case 'uqColumns': {
      const asideBlocks = a(b.aside)
      const navBlock = asideBlocks.find((x: any) => x?.blockType === 'uqSidenav')
      const nav = navBlock ? { title: s(navBlock.sectionTitle), url: s(navBlock.sectionUrl) || undefined, links: sidenavLinks(navBlock) } : undefined
      const main = uqToSections(b.main)
      const aside = uqToSections(asideBlocks.filter((x: any) => x !== navBlock))
      return withHead([{ kind: 'columns', nav, main, aside, asideSide: b.layout === 'sidebar' ? 'left' : 'right' }])
    }
    case 'uqPanel': {
      // aside info box → prose: facts as "Label: value" lines, section links as a list
      const children: any[] = []
      const facts = a(b.facts).filter((f: any) => s(f.label) || s(f.value))
      if (facts.length) children.push(...facts.map((f: any) => paragraph([textNode(`${s(f.label)}: `, 1), textNode(s(f.value))])))
      for (const sec of a(b.sections)) {
        if (s(sec?.heading)) children.push(heading(s(sec.heading), 'h3'))
        for (const r of a(sec?.meta)) if (s(r?.text)) children.push(paragraph([r.url ? linkNode({ label: s(r.text), url: s(r.url) }) : textNode(s(r.text))]))
        const ls = links(sec?.links)
        if (ls.length) children.push(list(ls.map((l) => [linkNode(l)])))
      }
      const btn = link(b.button?.label, b.button?.url, b.button?.newTab)
      return children.length || btn ? [{ kind: 'prose', title: s(b.title) || undefined, body: children.length ? rich(children) : undefined, buttons: defined([btn]) }] : []
    }
    default:
      return []
  }
}

function sidenavLinks(b: any): NavLink[] {
  return a(b?.navItems)
    .filter((n: any) => s(n?.label) && s(n?.url))
    .map((n: any) => ({
      label: s(n.label),
      url: s(n.url),
      current: Boolean(n.isCurrent),
      children: a(n.subItems).filter((x: any) => s(x?.label) && s(x?.url)).map((x: any) => ({ label: s(x.label), url: s(x.url), current: Boolean(x.isCurrent) })),
    }))
}

/* ============================================================================================
 * sections → OX
 * ========================================================================================== */
let galleries = 0
const ICONS = new Set<string>(UQ_ICONS)
const anchor = (v?: string) => (v && /^[A-Za-z][\w-]*$/.test(v) ? v : undefined)
const lnk = (l?: Link) => (l?.url ? { label: l.label || l.url, url: l.url, newTab: Boolean(l.newTab) } : undefined)
const head = (title?: string, intro?: string, l?: Link) => (title || intro || l?.url ? { title, intro, link: lnk(l) } : undefined)
/** Card-grid columns: the source's choice, else what fills complete rows for this many cards. */
const cols = (n: number, pref?: string): '2' | '3' | '4' =>
  pref === '2' || pref === '3' || pref === '4' ? pref : n === 2 ? '2' : n <= 1 || n % 3 === 0 ? '3' : '4'
const linksRich = (ls?: Link[]) => {
  const v = (ls || []).filter((l) => l?.url)
  return v.length ? rich([list(v.map((l) => [linkNode(l)]))]) : undefined
}
const metaIcon = (url?: string) => (url?.startsWith('mailto:') ? 'mail' : url?.startsWith('tel:') ? 'phone' : url ? 'globe' : 'map-pin')

export function sectionsToUq(sections: Section[], level: 0 | 1 | 2 = 0): any[] {
  return sections.flatMap((sec) => uqFrom(sec, level))
}

function uqFrom(sec: Section, level: 0 | 1 | 2): any[] {
  const B = (blockType: string, data: Record<string, unknown>) => ({ id: id(), blockType, ...data })
  switch (sec.kind) {
    case 'hero': {
      if (level > 0) return sec.title ? [B('uqHeading', { text: sec.title, level: 'h2' })] : []
      const slides = sec.slides || []
      const image = sec.image || slides[0]?.image
      const buttons = (sec.buttons || []).filter((l) => l.url)
      const moreButtons = (ls: Link[]) => (ls.length ? [B('uqLinkList', { style: 'textLinks', items: ls.map((l) => ({ id: id(), ...lnk(l), icon: 'chevron-right' })) })] : [])
      if (sec.style === 'feature' && (image || sec.video || sec.embedUrl)) {
        const btn = lnk(buttons[0] || slides[0]?.link)
        // background media: uploaded video > YouTube / Vimeo > slideshow > image (+ mobile crop)
        const media = sec.video
          ? { mediaType: 'video', videoFile: sec.video, videoAutoplay: true, videoLoop: true, videoMuted: true }
          : sec.embedUrl
            ? { mediaType: 'external_video', embedUrl: sec.embedUrl }
            : slides.length > 1
              ? { mediaType: 'carousel', carouselSlides: slides.map((sl) => ({ id: id(), slideImage: sl.image, slideTitle: sl.heading, slideCaption: sl.text })), slideInterval: 6, carouselTransition: 'fade' }
              : { mediaType: 'image', mobileImage: sec.mobileImage }
        return [
          B('uqHero', { source: 'manual', ...media, image, srTitle: sec.srTitle, title: sec.title || slides[0]?.heading, text: sec.text || slides[0]?.text, button: btn }),
          ...moreButtons(buttons.slice(1)),
        ]
      }
      if (sec.style === 'split' && image) {
        return [B('uqSplitHero', { title: sec.title || '', intro: richFromText(sec.text), image, buttons: buttons.map((l, i) => ({ ...lnk(l), style: i ? 'secondary' : 'primary', icon: 'chevron-right' })) })]
      }
      return [B('uqPageHero', { variant: 'default', title: sec.title, intro: richFromText(sec.text), image, mobileImage: sec.mobileImage }), ...moreButtons(buttons)]
    }
    case 'heading':
      return [B('uqHeading', { text: sec.text, level: sec.level || 'h2', sec: anchor(sec.anchor) ? { anchor: sec.anchor } : undefined })]
    case 'prose': {
      const body = portableRich(sec.body, 'unique')
      if (sec.title && level === 0) {
        return [B('uqTextSplit', { title: sec.title, body, buttons: (sec.buttons || []).filter((l) => l.url).map((l) => ({ ...lnk(l), style: 'primary', icon: 'chevron-right' })) })]
      }
      const content = joinRich(sec.title ? rich([heading(sec.title)]) : undefined, body, linksRich(sec.buttons))
      return content && hasContent(content) ? [B('uqRichText', { body: content, size: 'base', width: level === 0 ? 'col8' : 'full' })] : []
    }
    case 'image':
      return [B('uqFigure', { image: sec.image, caption: sec.caption, captionStyle: sec.caption ? 'bar' : 'plain', rounded: true, link: sec.url ? { url: sec.url } : undefined })]
    case 'gallery': {
      if (sec.items.some((it) => it.url && !/youtu\.?be|vimeo/i.test(it.url))) {
        // linked images → cards (the card title is the link); untitled slides fall back to the image alt text
        const items: Card[] = sec.items.map((it) => ({
          title: it.caption || it.label || s(it.image?.alt) || 'Learn more',
          image: it.image,
          url: it.url,
          linkLabel: it.caption && it.label ? it.label : undefined,
        }))
        return uqFrom({ kind: 'cards', title: sec.title, intro: sec.intro, items }, level)
      }
      return [
        B('uqGallery', {
          head: head(sec.title, sec.intro),
          group: `gallery-${++galleries}`,
          items: sec.items.map((it) => ({ id: id(), image: it.image, caption: it.caption, wide: false, videoUrl: it.url })),
        }),
      ]
    }
    case 'video': {
      const side = Boolean(sec.title || sec.text) && level < 2
      return [
        B('uqVideo', {
          poster: sec.poster,
          sourceType: sec.file && !sec.embedUrl ? 'file' : 'embed',
          embedUrl: sec.embedUrl,
          file: sec.file,
          caption: sec.caption,
          layout: side ? 'withText' : 'full',
          sideTitle: side ? sec.title : undefined,
          sideBody: side ? richFromText(sec.text) : undefined,
        }),
      ]
    }
    case 'quote':
      return [B('uqQuote', { variant: level === 0 || sec.feature ? 'feature' : 'inline', theme: 'light', quote: sec.text, cite: sec.cite })]
    case 'notice':
      return [B('uqNotice', { variant: sec.tone || 'info', title: sec.title, text: plainText(sec.body) || sec.title || '' })]
    case 'feature': {
      const own = [...(sec.link ? [sec.link] : []), ...(sec.links || [])]
      // uqFeature has no linked heading: keep the heading's URL as one more link
      const titled = sec.titleUrl && !own.some((l) => l.url === sec.titleUrl) ? [{ label: sec.title || 'Learn more', url: sec.titleUrl }] : []
      const extra = [...(sec.links || []), ...titled]
      if (level > 0 && !sec.image) return uqFrom({ kind: 'prose', title: sec.title, body: sec.body, buttons: [...(sec.link ? [sec.link] : []), ...extra] }, level)
      // Template 1 / DU look: open split (image or pattern panel + text), links as a » chevron list.
      const cta = sec.link || (extra.length > 6 ? extra[0] : undefined)
      return [
        B('uqFeature', {
          theme: sec.dark ? 'dark' : 'light',
          reverse: sec.imageSide === 'right',
          image: sec.image,
          title: sec.title,
          body: portableRich(sec.body, 'unique'),
          links: extra.filter((l) => l.url && l !== cta).slice(0, 6).map((l) => ({ id: id(), ...lnk(l) })),
          cta: lnk(cta),
        }),
      ]
    }
    case 'cards': {
      const h = head(sec.title, sec.intro, sec.link)
      if (sec.style === 'tiles') return [B('uqTiles', { head: h, items: sec.items.map((c) => ({ id: id(), image: c.image, title: c.title, url: c.url || '#', newTab: c.newTab })) })]
      return [
        B('uqCardGrid', {
          head: h,
          source: 'manual',
          columns: cols(sec.items.length, sec.columns),
          variant: sec.style === 'person' ? 'person' : 'default',
          items: sec.items.map((c) => ({
            id: id(),
            image: c.image,
            title: c.title,
            newTab: c.newTab,
            kicker: c.kicker,
            text: c.text,
            role: c.role,
            url: c.url || c.video,
            play: Boolean(c.video),
            meta: c.linkLabel && c.url ? [{ id: id(), icon: 'chevron-right', text: c.linkLabel }] : undefined,
          })),
        }),
      ]
    }
    case 'stats':
      // Template 3 big-number band (on the page); the description becomes the small source line
      return [
        B('uqStats', {
          head: head(sec.title, sec.intro),
          style: level === 0 ? 'band' : 'grid',
          items: sec.items.map((x) => ({ id: id(), value: x.value, label: x.label, source: x.note })),
        }),
      ]
    case 'links': {
      const items = sec.items.filter((l) => l.url)
      if (sec.style === 'grid') return [B('uqLinkGrid', { title: sec.title || '', links: items.map((l) => ({ id: id(), ...lnk(l) })) })]
      const out: any[] = []
      if (sec.intro) {
        out.push(B('uqRichText', { body: joinRich(sec.title ? rich([heading(sec.title)]) : undefined, richFromText(sec.intro)), width: level === 0 ? 'col8' : 'full' }))
      }
      out.push(
        B('uqLinkList', {
          title: sec.intro ? undefined : sec.title,
          titleStyle: 'h2',
          style: 'rules',
          items: items.map((l) => ({ id: id(), ...lnk(l), suffix: l.badge ? ` (${l.badge})` : undefined, icon: 'chevron-right' })),
          more: lnk(sec.more),
        }),
      )
      return out
    }
    case 'buttons':
      return sec.items.length ? [B('uqLinkList', { style: 'textLinks', items: sec.items.filter((l) => l.url).map((l) => ({ id: id(), ...lnk(l), icon: 'chevron-right' })) })] : []
    case 'cta':
      return [B('uqCtaBand', { theme: sec.dark === false ? 'light' : 'dark', title: sec.title, text: sec.text, button: lnk(sec.button) })]
    case 'accordion':
      return [
        B('uqAccordion', {
          variant: level === 0 ? 'block' : 'plain',
          itemLevel: 'h3',
          title: sec.title,
          showExpandAll: sec.items.length > 1,
          intro: portableRich(sec.intro, 'unique'),
          items: sec.items.map((it) => ({
            id: id(),
            heading: it.title,
            openByDefault: Boolean(it.open),
            content: joinRich(portableRich(it.body, 'unique'), sectionsToRich(it.children || [])) || richFromText(it.title),
          })),
        }),
      ]
    case 'tabs':
      if (level === 2) return uqFrom({ kind: 'accordion', title: sec.title, items: sec.items.map((t) => ({ title: t.label, body: t.body, children: t.children })) }, level)
      return [
        B('uqTabs', {
          head: head(sec.title),
          ariaLabel: sec.title || 'Tab navigation',
          items: sec.items.map((t) => ({ id: id(), label: t.label, content: portableRich(t.body, 'unique'), blocks: sectionsToUq(t.children, 2) })),
        }),
      ]
    case 'table':
      return [
        B('uqTable', {
          caption: sec.caption,
          rowHeaders: Boolean(sec.rowHeaders),
          columns: sec.columns.filter(Boolean).map((t) => ({ id: id(), text: t })),
          rows: sec.rows.map((r) => ({ id: id(), cells: r.map((c) => ({ id: id(), text: c.text, url: c.url })) })),
        }),
      ]
    case 'news':
      if (sec.items?.length) {
        return uqFrom({ kind: 'cards', title: sec.title, intro: sec.intro, link: sec.link, items: sec.items }, level)
      }
      return [B('uqCardGrid', { head: head(sec.title, sec.intro, sec.link), source: 'news', limit: sec.limit || 4, category: sec.category, columns: cols(sec.limit || 4) })]
    case 'events': {
      const h = head(sec.title, sec.intro, sec.link)
      const more = (sec.links || []).filter((l) => l.url)
      const extra = more.length ? [B('uqLinkList', { style: 'textLinks', items: more.map((l) => ({ id: id(), ...lnk(l), icon: 'chevron-right' })) })] : []
      if (!sec.items?.length) return [B('uqEventList', { head: h, source: sec.past ? 'past' : 'upcoming', limit: sec.limit || 6, showImages: true }), ...extra]
      return [
        B('uqEventList', {
          head: h,
          source: 'manual',
          showImages: true,
          items: sec.items.map((e) => {
            const parsed = (e.date || '').match(/([A-Za-z]{3,})\.?\s+(\d{1,2})/)
            return {
              id: id(),
              day: e.day || parsed?.[2] || '',
              month: (e.month || parsed?.[1] || '').replace(/\.$/, '').slice(0, 3),
              title: e.title,
              url: e.url,
              text: e.text,
              image: e.image,
              meta: defined([
                e.date && { id: id(), icon: 'calendar', text: e.date },
                e.time && { id: id(), icon: 'clock', text: e.time },
                e.place && { id: id(), icon: 'map-pin', text: e.place },
              ]),
            }
          }),
        }),
        ...extra,
      ]
    }
    case 'embed':
      return [B('uqVideo', { sourceType: 'embed', embedUrl: sec.src, playLabel: sec.title || 'Embedded content', caption: sec.title, layout: 'full' })]
    case 'columns': {
      const heading0 = sec.heading ? [B('uqHeading', { text: sec.heading, level: 'h2' })] : []
      if (level > 0) return [...heading0, ...sectionsToUq(sec.main, level), ...sectionsToUq(sec.aside, level)]
      const nav = sec.nav?.links.length
        ? [
            B('uqSidenav', {
              sectionTitle: sec.nav.title || 'In this section',
              sectionUrl: sec.nav.url || sec.nav.links[0]?.url || '#',
              mobileToggle: 'In this section',
              navItems: sec.nav.links.map((l: NavLink) => ({
                id: id(),
                label: l.label,
                url: l.url,
                isCurrent: Boolean(l.current),
                subItems: (l.children || []).map((c) => ({ id: id(), label: c.label, url: c.url, isCurrent: Boolean(c.current) })),
              })),
            }),
          ]
        : []
      const aside = [...nav, ...sectionsToUq(sec.aside, 1)]
      if (!aside.length) return [...heading0, ...sectionsToUq(sec.main, 0)]
      return [
        B('uqColumns', {
          layout: nav.length || sec.asideSide === 'left' ? 'sidebar' : 'wide',
          mainTag: 'div',
          asideLabel: nav.length ? 'Section navigation' : undefined,
          main: [...heading0, ...sectionsToUq(sec.main, 1)],
          aside,
        }),
      ]
    }
    case 'profile':
      return [
        B('uqProfile', {
          image: sec.image,
          name: sec.name,
          nameLevel: 'h2',
          role: sec.role,
          tags: (sec.tags || []).map((t) => ({ id: id(), label: t })),
          contact: (sec.contact || []).map((c) => ({ id: id(), icon: metaIcon(c.url), text: c.label, url: c.url })),
          bio: portableRich(sec.bio, 'unique'),
          buttons: (sec.buttons || []).filter((l) => l.url).map((l) => ({ id: id(), ...lnk(l), style: 'primary', icon: 'chevron-right' })),
        }),
      ]
    case 'contacts':
      return [
        B('uqContactCards', {
          head: head(sec.title, sec.intro),
          variant: sec.items.some((c) => c.value) ? 'contact' : 'feature',
          columns: sec.items.length % 4 === 0 ? '4' : '3',
          items: sec.items.map((c) => ({ id: id(), icon: c.icon && ICONS.has(c.icon) ? c.icon : metaIcon(c.url), title: c.title, value: c.value, valueUrl: c.url, text: c.text })),
        }),
      ]
    case 'select': {
      const options = sec.options.filter((o) => o.url).map((o) => ({ id: id(), ...lnk(o) }))
      if (!options.length) return []
      // Template 1 audience gateway ("Start your journey: [select] Explore")
      return level === 0
        ? [B('uqGateway', { title: sec.title || 'Start your journey:', buttonLabel: sec.buttonLabel || 'Explore', options })]
        : [B('uqLinkGrid', { title: sec.title || '', links: options })]
    }
    case 'divider':
      return []
    default:
      return []
  }
}
