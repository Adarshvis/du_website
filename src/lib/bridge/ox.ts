/**
 * Template 2 (Oxford-style) adapter: `ox-pages.layout` blocks ⇄ canonical sections.
 * Field names follow src/blocks/ox/*.ts; output blocks are what src/components/ox/blocks/*.tsx read.
 *
 * Nesting (mirrors src/blocks/ox/layout.ts): level 0 = page, level 1 = inside oxColumns (no heroes,
 * no columns), level 2 = inside an oxTabs panel (no tabs either).
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { OX_ICONS } from '../../blocks/ox/shared'
import { LUCIDE_SELECT_OPTIONS } from '../lucideIcons'
import { hasContent, heading, heroExtras, heroFlat, joinRich, linkNode, linesRich, list, paragraph, plainText, portableRich, rich, richFromText, richLinks, sectionsToRich, textNode } from './rich'
import type { Card, EventItem, Link, NavLink, Section } from './types'
import { a, badgeLines, badgeRows, defined, id, link, links, m, metaLines, s, statValue, tags, withKicker } from './util'

const headOf = (b: any) => ({ title: s(b?.head?.title), intro: s(b?.head?.intro), link: link(b?.head?.link?.label, b?.head?.link?.url, b?.head?.link?.newTab) })

/* ============================================================================================
 * OX → sections
 * ========================================================================================== */
export function oxToSections(blocks: unknown): Section[] {
  return a(blocks).flatMap((b) => oxBlock(b))
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const monthFull = (abbr: string) => MONTHS.find((x) => x.toLowerCase().startsWith(abbr.toLowerCase().slice(0, 3))) || abbr

function oxBlock(b: any): Section[] {
  if (!b || typeof b !== 'object') return []
  const head = headOf(b)
  /** prepend the section head as a heading for kinds without a title slot */
  const withHead = (secs: Section[]): Section[] => [...(head.title ? [{ kind: 'heading', text: head.title } as Section] : []), ...secs]
  switch (b.blockType) {
    /* heroes */
    case 'oxHero': {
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
          meta: !news && badgeLines(b.badges).length ? badgeLines(b.badges) : undefined,
          buttons: defined([btn]),
        },
      ]
      const tiles = a(b.tiles).filter((t: any) => s(t.title))
      if (tiles.length) out.push({ kind: 'cards', style: 'tiles', items: tiles.map((t: any) => ({ title: s(t.title), image: m(t.image), url: s(t.url) || undefined, newTab: Boolean(t.newTab) })) })
      return out
    }
    case 'oxPageHero': {
      const stacked = b.variant === 'stacked'
      const meta = stacked ? [...badgeLines(b.badges), ...metaLines(b.meta)] : []
      const t = stacked ? tags(b.tags) : []
      const body = portableRich(b.intro, 'ox')
      return [
        {
          kind: 'hero',
          style: 'page',
          title: s(b.title),
          text: plainText(b.intro),
          body: richLinks(body).length ? body : undefined,
          image: m(b.image),
          caption: m(b.image) ? s(b.caption) || undefined : undefined,
          meta: meta.length ? meta : undefined,
          byline: stacked && (s(b.byline?.name) || s(b.byline?.role)) ? { name: s(b.byline.name) || undefined, role: s(b.byline.role) || undefined, image: m(b.byline.image) } : undefined,
          tags: t.length ? t : undefined,
        },
      ]
    }
    case 'oxSplitHero':
      return [{ kind: 'hero', style: 'split', title: s(b.title), text: plainText(b.intro), image: m(b.image), buttons: links(b.buttons) }]

    /* content */
    case 'oxRichText':
      return hasContent(b.body) || head.title ? [{ kind: 'prose', title: head.title || undefined, body: joinRich(richFromText(head.intro), portableRich(b.body, 'ox')), buttons: defined([head.link]) }] : []
    case 'oxHeading':
      return s(b.text) ? [{ kind: 'heading', text: s(b.text), level: b.level === 'h3' || b.level === 'h4' ? 'h3' : 'h2', anchor: s(b.sec?.anchor) || undefined }] : []
    case 'oxFigure':
    case 'oxMap':
      return m(b.image) ? [{ kind: 'image', image: m(b.image), caption: s(b.caption) || s(b.image?.caption) || undefined, url: s(b.link?.url) || undefined }] : []
    case 'oxQuote':
      return s(b.quote) ? [{ kind: 'quote', text: s(b.quote), cite: s(b.cite), feature: b.variant === 'feature' }] : []
    case 'oxStats':
      return [{ kind: 'stats', title: head.title, intro: head.intro, link: head.link, items: a(b.items).filter((x: any) => s(x.value)).map((x: any) => ({ value: s(x.value), label: s(x.label) })) }]
    case 'oxKeyFacts':
      return [{ kind: 'stats', title: head.title || undefined, intro: head.intro || undefined, link: head.link, items: a(b.items).filter((x: any) => s(x.value)).map((x: any) => ({ value: s(x.value), label: s(x.label), note: s(x.note) || undefined })) }]
    case 'oxNotice':
      return [{ kind: 'notice', title: s(b.title), body: richFromText(b.text), tone: ['warning', 'error', 'success'].includes(b.variant) ? b.variant : 'info' }]
    case 'oxVideo':
      return [
        // a section head next to the side title / text: the head goes above the video
        ...(s(b.sideTitle) && head.title ? [{ kind: 'heading', text: head.title } as Section] : []),
        ...(plainText(b.sideBody) && head.intro ? [{ kind: 'prose', body: richFromText(head.intro) } as Section] : []),
        {
          kind: 'video',
          title: s(b.sideTitle) || head.title,
          text: plainText(b.sideBody) || head.intro,
          poster: m(b.poster),
          embedUrl: b.sourceType === 'file' ? undefined : s(b.embedUrl) || undefined,
          file: b.sourceType === 'file' ? m(b.file) : undefined,
          caption: s(b.caption),
          transcript: link(b.transcript?.label, b.transcript?.url, b.transcript?.newTab),
          tags: tags(b.sideTags).length ? tags(b.sideTags) : undefined,
        },
        ...(head.link ? [{ kind: 'buttons', items: [head.link] } as Section] : []),
      ]
    case 'oxTable':
      return withHead([
        {
          kind: 'table',
          caption: s(b.caption),
          columns: a(b.columns).map((c: any) => s(c?.text)),
          rows: a(b.rows).map((r: any) => a(r?.cells).map((c: any) => ({ text: s(c?.text), url: s(c?.url) || undefined }))),
          rowHeaders: b.rowHeaders !== false,
        },
      ])
    case 'oxTextSplit':
      return [{ kind: 'prose', title: s(b.title), body: portableRich(b.body, 'ox'), buttons: links(b.buttons) }]
    case 'oxFeature':
      return [
        {
          kind: 'feature',
          title: s(b.title),
          body: portableRich(b.body, 'ox'),
          contact: a(b.contact).filter((c: any) => s(c?.text)).map((c: any) => ({ label: s(c.text), url: s(c.url) || undefined })),
          image: m(b.image),
          imageSide: b.reverse ? 'right' : 'left',
          link: link(b.cta?.label, b.cta?.url, b.cta?.newTab),
          dark: b.theme !== 'light',
        },
      ]
    case 'oxCtaBand':
      return [{ kind: 'cta', title: s(b.title), text: s(b.text), button: link(b.button?.label, b.button?.url, b.button?.newTab), dark: b.theme !== 'light' }]
    case 'oxSearchBand':
    case 'oxSearchResults':
    case 'oxContactForm':
    case 'oxShare':
      // site-search / form / share widgets have no content to carry over
      return []

    /* lists */
    case 'oxTiles':
      return [{ kind: 'cards', style: 'tiles', title: head.title, intro: head.intro, link: head.link, items: a(b.items).filter((t: any) => s(t.title)).map((t: any) => ({ title: s(t.title), image: m(t.image), url: s(t.url) || undefined, newTab: Boolean(t.newTab) })) }]
    case 'oxCardGrid': {
      if (b.source === 'news') return [{ kind: 'news', title: head.title, intro: head.intro, link: head.link, limit: Number(b.limit) || 4, category: s(b.category) || undefined }]
      if (b.source === 'events') return [{ kind: 'events', title: head.title, intro: head.intro, link: head.link, limit: Number(b.limit) || 4, category: s(b.category) || undefined }]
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
          meta: [...badgeLines(c.badges), ...metaLines(c.meta)].length ? [...badgeLines(c.badges), ...metaLines(c.meta)] : undefined,
          tags: tags(c.tags).length > (s(c.kicker) ? 0 : 1) ? tags(c.tags).slice(s(c.kicker) ? 0 : 1) : undefined,
        }))
      return [{ kind: 'cards', style: b.variant === 'person' ? 'person' : items.some((c) => c.image) ? 'teaser' : 'text', title: head.title, intro: head.intro, link: head.link, columns: ['2', '3', '4'].includes(b.columns) ? b.columns : undefined, items }]
    }
    case 'oxCarousel':
      if (b.source === 'news') return [{ kind: 'news', title: head.title, intro: head.intro, link: head.link, limit: Number(b.limit) || 8 }]
      return [{ kind: 'cards', title: head.title, intro: head.intro, link: head.link, items: a(b.items).filter((c: any) => s(c.title)).map((c: any) => ({ title: s(c.title), kicker: s(c.kicker), image: m(c.image), url: s(c.url) || undefined, newTab: Boolean(c.newTab) })) }]
    case 'oxLinkGrid':
      return [{ kind: 'links', style: 'grid', title: s(b.title), items: links(b.links) }]
    case 'oxLinkList':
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
    case 'oxNewsList':
      if (b.source !== 'manual') return [{ kind: 'news', title: head.title, intro: head.intro, link: head.link, limit: Number(b.limit) || 5, category: s(b.category) || undefined }]
      return [{ kind: 'news', title: head.title, intro: head.intro, link: head.link, items: a(b.items).filter((c: any) => s(c.title)).map((c: any) => ({ title: s(c.title), text: s(c.text), image: m(c.image), url: s(c.url) || undefined, kicker: s(a(c.tags)[0]?.label) || undefined })) }]
    case 'oxEventList': {
      if (b.source !== 'manual') return [{ kind: 'events', title: head.title, intro: head.intro, link: head.link, limit: Number(b.limit) || 6, past: b.source === 'past', category: s(b.category) || undefined }]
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
            newTab: Boolean(e.newTab) || undefined,
            tags: tags(e.tags).length ? tags(e.tags) : undefined,
            meta: meta.filter((x: any) => !['calendar', 'clock', 'map-pin'].includes(x?.icon) && s(x?.text)).map((x: any) => s(x.text)),
          }
        })
      return [{ kind: 'events', title: head.title, intro: head.intro, link: head.link, items }]
    }
    case 'oxAzIndex': {
      const groups = a(b.groups).map((g: any) => ({ title: s(g.letter), items: links(g.links) })).filter((g) => g.title && g.items.length)
      return groups.length ? [{ kind: 'links', style: 'az', items: groups.flatMap((g) => g.items), groups }] : []
    }
    case 'oxGallery':
      return [{ kind: 'gallery', title: head.title, intro: head.intro, items: a(b.items).filter((it: any) => m(it.image)).map((it: any) => ({ image: m(it.image), large: m(it.large), caption: s(it.caption) || undefined, url: s(it.videoUrl) || undefined })) }]
    case 'oxContactCards':
      return [{ kind: 'contacts', title: head.title, intro: head.intro, items: a(b.items).filter((c: any) => s(c.title)).map((c: any) => ({ title: s(c.title), value: s(c.value), url: s(c.valueUrl) || undefined, text: s(c.text), icon: s(c.icon) || undefined })) }]
    case 'oxProfile':
      return [
        {
          kind: 'profile',
          name: s(b.name),
          role: s(b.role),
          image: m(b.image),
          bio: portableRich(b.bio, 'ox'),
          tags: tags(b.tags),
          contact: a(b.contact).map((c: any) => ({ label: s(c?.text), url: s(c?.url) || undefined })).filter((c) => c.label),
          buttons: links(b.buttons),
        },
      ]

    /* interactive + layout */
    case 'oxAccordion':
      return [
        {
          kind: 'accordion',
          title: s(b.title) || head.title || undefined,
          intro: portableRich(b.intro, 'ox'),
          items: a(b.items).filter((it: any) => s(it.heading)).map((it: any) => ({ title: s(it.heading), open: Boolean(it.openByDefault), body: portableRich(it.content, 'ox') })),
        },
      ]
    case 'oxTabs':
      return [{ kind: 'tabs', title: head.title || undefined, items: a(b.items).filter((t: any) => s(t.label)).map((t: any) => ({ label: s(t.label), body: portableRich(t.content, 'ox'), children: oxToSections(t.blocks) })) }]
    case 'oxSidenav':
      return [{ kind: 'links', title: s(b.sectionTitle), items: sidenavLinks(b).flatMap((l) => [l, ...(l.children || [])]) }]
    case 'oxColumns': {
      const asideBlocks = a(b.aside)
      const navBlock = asideBlocks.find((x: any) => x?.blockType === 'oxSidenav')
      const toc = navBlock?.showToc ? links(navBlock.tocItems) : []
      const nav = navBlock ? { title: s(navBlock.sectionTitle), url: s(navBlock.sectionUrl) || undefined, links: sidenavLinks(navBlock), toc: toc.length ? { title: s(navBlock.tocTitle) || undefined, links: toc } : undefined } : undefined
      const main = oxToSections(b.main)
      const aside = oxToSections(asideBlocks.filter((x: any) => x !== navBlock))
      return withHead([{ kind: 'columns', nav, main, aside, asideSide: b.layout === 'sidebar' ? 'left' : 'right' }])
    }
    case 'oxPanel': {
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
const ICONS = new Set<string>([...OX_ICONS, ...LUCIDE_SELECT_OPTIONS.map((o) => o.value)])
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

export function sectionsToOx(sections: Section[], level: 0 | 1 | 2 = 0): any[] {
  return sections.flatMap((sec) => oxFrom(sec, level))
}

/** "Label: value" lines are badges (sr-only label + value), anything else a meta row. */
const isBadge = (t: string) => /^[^:]{1,40}:\s+\S/.test(t)

function oxFrom(sec: Section, level: 0 | 1 | 2): any[] {
  const B = (blockType: string, data: Record<string, unknown>) => ({ id: id(), blockType, ...data })
  const textLinks = (ls: (Link | undefined)[]) => {
    const v = ls.filter((l): l is Link => Boolean(l?.url))
    return v.length ? [B('oxLinkList', { style: 'textLinks', items: v.map((l) => ({ id: id(), ...lnk(l), icon: 'chevron-right' })) })] : []
  }
  switch (sec.kind) {
    case 'hero': {
      if (level > 0) return sectionsToOx(heroFlat(sec), level)
      const slides = sec.slides || []
      const image = sec.image || slides[0]?.image
      const buttons = (sec.buttons || []).filter((l) => l.url)
      const moreButtons = (ls: Link[]) => (ls.length ? [B('oxLinkList', { style: 'textLinks', items: ls.map((l) => ({ id: id(), ...lnk(l), icon: 'chevron-right' })) })] : [])
      const rest = (has: Parameters<typeof heroExtras>[1]) => {
        const r = heroExtras(sec, has)
        return r ? [B('oxRichText', { body: portableRich(r, 'ox'), size: 'small', width: 'col8' })] : []
      }
      const intro = sec.body ? portableRich(sec.body, 'ox') : richFromText(sec.text)
      const video = sec.video || (slides.length === 1 ? slides[0].video : undefined)
      if (sec.style === 'feature' && (image || video || sec.embedUrl)) {
        const btn = lnk(buttons[0] || slides[0]?.link)
        // oxHero has one button and no per-slide links: the other buttons / slide links follow as text links
        const seen = new Set([btn?.url])
        const more = [...buttons.slice(1), ...slides.flatMap((sl) => [sl.link, sl.secondary])].filter((l): l is Link => {
          if (!l?.url || seen.has(l.url)) return false
          seen.add(l.url)
          return true
        })
        // background media: uploaded video > YouTube / Vimeo > slideshow > image (+ mobile crop)
        const media = video
          ? { mediaType: 'video', videoFile: video, videoAutoplay: true, videoLoop: true, videoMuted: true }
          : sec.embedUrl
            ? { mediaType: 'external_video', embedUrl: sec.embedUrl }
            : slides.length > 1
              ? { mediaType: 'carousel', carouselSlides: slides.map((sl) => ({ id: id(), slideImage: sl.image, slideTitle: sl.heading, slideCaption: withKicker(sl.kicker, sl.text) })), slideInterval: 6, carouselTransition: 'fade' }
              : { mediaType: 'image', mobileImage: sec.mobileImage }
        const kicker = sec.kicker || (slides.length === 1 ? slides[0].kicker : undefined)
        const badges = [...(kicker ? [kicker] : []), ...(sec.meta || [])]
        return [
          B('oxHero', { source: 'manual', ...media, image, srTitle: sec.srTitle, title: sec.title || slides[0]?.heading, text: sec.text || slides[0]?.text, badges: badges.length ? badgeRows(badges) : undefined, button: btn }),
          ...moreButtons(more),
          ...rest({ kicker: true, meta: true }),
        ]
      }
      if (sec.style === 'split' && image) {
        return [B('oxSplitHero', { title: sec.title || '', intro, image, buttons: buttons.map((l, i) => ({ ...lnk(l), style: i ? 'secondary' : 'primary', icon: 'chevron-right' })) }), ...rest({ body: true })]
      }
      const stacked = Boolean(sec.meta?.length || sec.byline || sec.tags?.length)
      return [
        B('oxPageHero', {
          variant: stacked ? 'stacked' : 'default',
          title: sec.title,
          intro,
          image,
          mobileImage: sec.mobileImage,
          caption: image ? sec.caption : undefined,
          badges: sec.meta?.length ? badgeRows(sec.meta) : undefined,
          byline: sec.byline ? { name: sec.byline.name, role: sec.byline.role, image: sec.byline.image } : undefined,
          tags: sec.tags?.length ? sec.tags.map((t) => ({ id: id(), label: t.label, url: t.url })) : undefined,
        }),
        ...moreButtons(buttons),
        ...rest({ body: true, meta: true, byline: true, tags: true, caption: Boolean(image) }),
      ]
    }
    case 'heading':
      return [B('oxHeading', { text: sec.text, level: sec.level || 'h2', sec: anchor(sec.anchor) ? { anchor: sec.anchor } : undefined })]
    case 'prose': {
      const body = portableRich(sec.body, 'ox')
      if (sec.title && level === 0) {
        return [B('oxTextSplit', { title: sec.title, body, buttons: (sec.buttons || []).filter((l) => l.url).map((l) => ({ ...lnk(l), style: 'primary', icon: 'chevron-right' })) })]
      }
      const content = joinRich(sec.title ? rich([heading(sec.title)]) : undefined, body, linksRich(sec.buttons))
      return content && hasContent(content) ? [B('oxRichText', { body: content, size: 'base', width: level === 0 ? 'col8' : 'full' })] : []
    }
    case 'image':
      // oxFigure renders no link: the image's link follows it as a text link
      return [
        B('oxFigure', { image: sec.image, caption: sec.caption, captionStyle: sec.caption ? 'bar' : 'plain', rounded: true, link: sec.url ? { url: sec.url } : undefined }),
        ...textLinks([sec.url ? { label: s(sec.image?.alt) || 'Learn more', url: sec.url } : undefined]),
      ]
    case 'gallery': {
      if (sec.items.some((it) => it.url && !/youtu\.?be|vimeo/i.test(it.url))) {
        // linked images → cards (the card title is the link); untitled slides fall back to the image alt text
        const items: Card[] = sec.items.map((it) => ({
          title: it.caption || it.label || s(it.image?.alt) || 'Learn more',
          image: it.large || it.image,
          url: it.url,
          linkLabel: it.caption && it.label ? it.label : undefined,
        }))
        return oxFrom({ kind: 'cards', title: sec.title, intro: sec.intro, items }, level)
      }
      return [
        B('oxGallery', {
          head: head(sec.title, sec.intro),
          group: `gallery-${++galleries}`,
          items: sec.items.map((it) => ({ id: id(), image: it.image, large: it.large, caption: it.caption, wide: false, videoUrl: it.url })),
        }),
      ]
    }
    case 'video': {
      const side = Boolean(sec.title || sec.text || sec.body || sec.tags?.length) && level < 2
      const intro = level === 2 ? joinRich(sec.title ? rich([heading(sec.title, 'h3')]) : undefined, sec.body ? portableRich(sec.body, 'ox') : richFromText(sec.text)) : undefined
      return [
        ...(intro ? [B('oxRichText', { body: intro, size: 'base', width: 'full' })] : []),
        B('oxVideo', {
          poster: sec.poster,
          sourceType: sec.file && !sec.embedUrl ? 'file' : 'embed',
          embedUrl: sec.embedUrl,
          file: sec.file,
          caption: sec.caption,
          transcript: lnk(sec.transcript),
          layout: side ? 'withText' : 'full',
          sideTitle: side ? sec.title : undefined,
          sideBody: side ? (sec.body ? portableRich(sec.body, 'ox') : richFromText(sec.text)) : undefined,
          sideTags: side && sec.tags?.length ? sec.tags.map((t) => ({ id: id(), label: t.label, url: t.url })) : undefined,
        }),
        ...(!side && level === 2 ? textLinks((sec.tags || []).filter((t) => t.url)) : []),
      ]
    }
    case 'quote':
      return [B('oxQuote', { variant: level === 0 || sec.feature ? 'feature' : 'inline', theme: 'light', quote: sec.text, cite: sec.cite })]
    case 'quotes': {
      // portraits → person cards (portrait, name, role, the quote as text); otherwise quote blocks
      if (sec.items.some((q) => q.image)) {
        return oxFrom({ kind: 'cards', style: 'person', title: sec.title, intro: sec.intro, link: sec.link, items: sec.items.map((q) => ({ title: q.name || q.role || 'Quote', role: q.name ? q.role : undefined, text: `“${q.text}”`, image: q.image })) }, level)
      }
      return [
        ...(sec.title || sec.intro ? [B('oxRichText', { body: joinRich(sec.title ? rich([heading(sec.title)]) : undefined, richFromText(sec.intro)), width: level === 0 ? 'col8' : 'full' })] : []),
        ...sec.items.map((q) => B('oxQuote', { variant: level === 0 ? 'feature' : 'inline', theme: 'light', quote: q.text, cite: [q.name, q.role].filter(Boolean).join(', ') || undefined })),
        ...textLinks([sec.link]),
      ]
    }
    case 'notice':
      // oxNotice holds plain text: links in the source body follow it as text links
      return [B('oxNotice', { variant: sec.tone || 'info', title: sec.title, text: plainText(sec.body) || sec.title || '' }), ...textLinks(richLinks(sec.body))]
    case 'feature': {
      const own = [...(sec.link ? [sec.link] : []), ...(sec.links || [])]
      // oxFeature has no linked heading: keep the heading's URL as one more link
      const titled = sec.titleUrl && !own.some((l) => l.url === sec.titleUrl) ? [{ label: sec.title || 'Learn more', url: sec.titleUrl }] : []
      const extra = [...(sec.links || []), ...titled]
      const kicker = sec.kicker ? richFromText(sec.kicker) : undefined
      if (!sec.image) return oxFrom({ kind: 'prose', title: sec.title, body: joinRich(kicker, sec.body, linesRich(sec.contact || [])), buttons: [...(sec.link ? [sec.link] : []), ...extra] }, level)
      return [
        B('oxFeature', {
          theme: sec.dark === false ? 'light' : 'dark',
          reverse: sec.imageSide === 'right',
          image: sec.image,
          title: sec.title,
          body: joinRich(kicker, portableRich(sec.body, 'ox'), linksRich(sec.link ? extra : extra.slice(1))),
          contact: sec.contact?.length ? sec.contact.map((c) => ({ id: id(), icon: metaIcon(c.url), text: c.label, url: c.url })) : undefined,
          cta: lnk(sec.link || extra[0]),
        }),
      ]
    }
    case 'cards': {
      const h = head(sec.title, sec.intro, sec.link)
      const plainTiles = sec.items.every((c) => !c.text && !c.kicker && !c.role && !c.meta?.length && !c.tags?.length && !c.video)
      if (sec.style === 'tiles' && plainTiles) return [B('oxTiles', { head: h, items: sec.items.map((c) => ({ id: id(), image: c.image, title: c.title, url: c.url || '#', newTab: c.newTab })) })]
      return [
        B('oxCardGrid', {
          head: h,
          source: 'manual',
          columns: cols(sec.items.length, sec.columns),
          variant: sec.style === 'person' ? 'person' : 'default',
          mediaFit: sec.mediaFit || 'cover',
          items: sec.items.map((c) => {
            const meta = c.meta || []
            const rows = defined([c.linkLabel && c.url && { id: id(), icon: 'chevron-right', text: c.linkLabel }, ...meta.filter((t) => !isBadge(t)).map((t) => ({ id: id(), icon: 'info', text: t }))])
            return {
              id: id(),
              image: c.image,
              title: c.title,
              url: c.url,
              newTab: c.newTab,
              kicker: c.kicker,
              text: c.text,
              role: c.role,
              play: Boolean(c.video),
              badges: meta.some(isBadge) ? badgeRows(meta.filter(isBadge)) : undefined,
              tags: c.tags?.length ? c.tags.map((t) => ({ id: id(), label: t.label, url: t.url })) : undefined,
              meta: rows.length ? rows : undefined,
            }
          }),
        }),
      ]
    }
    case 'stats':
      // oxStats has no prefix / suffix / note / button / photo: value and label carry them, the button follows as a text link
      return [
        B('oxStats', { head: head(sec.title, sec.intro, sec.link), items: sec.items.map((x) => ({ id: id(), value: statValue(x), label: x.note ? `${x.label} — ${x.note}` : x.label })) }),
        ...textLinks([sec.button]),
      ]
    case 'links': {
      const items = sec.items.filter((l) => l.url)
      const label = (l: Link & { badge?: string }) => (l.badge ? `${l.label || l.url} (${l.badge})` : l.label || l.url)
      const out: any[] = []
      if (sec.style === 'az') {
        const groups = sec.groups?.length
          ? sec.groups
          : Object.values(
              items.reduce<Record<string, { title: string; items: Link[] }>>((acc, l) => {
                const L = (l.label || l.url || '#').trim().charAt(0).toUpperCase()
                const k = /[A-Z]/.test(L) ? L : '#'
                ;(acc[k] ||= { title: k, items: [] }).items.push(l)
                return acc
              }, {}),
            ).sort((x, y) => x.title.localeCompare(y.title))
        if (sec.title || sec.intro) out.push(B('oxRichText', { body: joinRich(sec.title ? rich([heading(sec.title)]) : undefined, richFromText(sec.intro)), width: level === 0 ? 'col8' : 'full' }))
        out.push(B('oxAzIndex', { sticky: true, groups: groups.map((g) => ({ id: id(), letter: g.title.slice(0, 3), links: g.items.filter((l) => l.url).map((l) => ({ id: id(), ...lnk(l) })) })) }))
        return [...out, ...textLinks([sec.more])]
      }
      if (sec.style === 'grid') {
        if (sec.intro) out.push(B('oxRichText', { body: joinRich(sec.title ? rich([heading(sec.title)]) : undefined, richFromText(sec.intro)), width: level === 0 ? 'col8' : 'full' }))
        return [...out, B('oxLinkGrid', { title: sec.intro ? '' : sec.title || '', links: items.map((l) => ({ id: id(), ...lnk(l), label: label(l) })) }), ...textLinks([sec.more])]
      }
      if (sec.intro && sec.style !== 'directory') {
        out.push(B('oxRichText', { body: joinRich(sec.title ? rich([heading(sec.title)]) : undefined, richFromText(sec.intro)), width: level === 0 ? 'col8' : 'full' }))
      }
      const listStyle = sec.style === 'directory' ? 'directory' : 'rules'
      out.push(
        B('oxLinkList', {
          title: sec.intro && sec.style !== 'directory' ? undefined : sec.title,
          intro: sec.style === 'directory' ? sec.intro : undefined,
          titleStyle: 'h2',
          style: listStyle,
          columns: sec.columns || (sec.style === 'directory' ? '3' : '1'),
          panel: Boolean(sec.panel),
          searchable: Boolean(sec.searchable),
          searchPlaceholder: sec.searchPlaceholder,
          initialCount: sec.initialCount ?? 0,
          viewMoreMode: sec.viewMoreMode || (sec.initialCount ? 'expand' : 'link'),
          viewMoreLabel: sec.viewMoreLabel,
          items: items.map((l) => ({
            id: id(),
            ...lnk(l),
            date: l.date,
            tag: l.tag,
            isNew: l.isNew,
            suffix: l.badge ? ` (${l.badge})` : undefined,
            icon: sec.style === 'files' ? 'download' : 'chevron-right',
            download: sec.style === 'files' || undefined,
          })),
          more: lnk(sec.more),
        }),
      )
      return out
    }
    case 'buttons':
      return sec.items.length ? [B('oxLinkList', { style: 'textLinks', items: sec.items.filter((l) => l.url).map((l) => ({ id: id(), ...lnk(l), icon: 'chevron-right' })) })] : []
    case 'cta': {
      // oxCtaBand has no photo / video / second button: a photo makes it a feature split, a video follows it
      const video = sec.video?.url ? [B('oxVideo', { sourceType: 'file', file: sec.video, poster: sec.image, caption: sec.title, layout: 'full' })] : []
      if (sec.image?.url && !video.length) {
        return [
          B('oxFeature', {
            theme: sec.dark === false ? 'light' : 'dark',
            image: sec.image,
            title: sec.title,
            body: joinRich(richFromText(sec.text), linksRich(sec.button && sec.secondary ? [sec.secondary] : [])),
            cta: lnk(sec.button || sec.secondary),
          }),
        ]
      }
      return [B('oxCtaBand', { theme: sec.dark === false ? 'light' : 'dark', title: sec.title, text: sec.text, button: lnk(sec.button) }), ...textLinks([sec.secondary]), ...video]
    }
    case 'accordion':
      return [
        B('oxAccordion', {
          variant: level === 0 ? 'block' : 'plain',
          itemLevel: 'h3',
          title: sec.title,
          showExpandAll: sec.items.length > 1,
          intro: portableRich(sec.intro, 'ox'),
          items: sec.items.map((it) => ({
            id: id(),
            heading: it.title,
            openByDefault: Boolean(it.open),
            content: joinRich(portableRich(it.body, 'ox'), sectionsToRich(it.children || [])) || richFromText(it.title),
          })),
        }),
      ]
    case 'tabs':
      if (level === 2) return oxFrom({ kind: 'accordion', title: sec.title, items: sec.items.map((t) => ({ title: t.label, body: t.body, children: t.children })) }, level)
      return [
        B('oxTabs', {
          head: head(sec.title),
          panel: Boolean(sec.panel),
          ariaLabel: sec.title || 'Tab navigation',
          items: sec.items.map((t) => ({ id: id(), label: t.label, content: portableRich(t.body, 'ox'), blocks: sectionsToOx(t.children, 2) })),
        }),
      ]
    case 'table':
      return [
        B('oxTable', {
          caption: sec.caption,
          rowHeaders: Boolean(sec.rowHeaders),
          columns: sec.columns.filter(Boolean).map((t) => ({ id: id(), text: t })),
          rows: sec.rows.map((r) => ({ id: id(), cells: r.map((c) => ({ id: id(), text: c.text, url: c.url })) })),
        }),
      ]
    case 'news':
      if (sec.items?.length) {
        return oxFrom({ kind: 'cards', title: sec.title, intro: sec.intro, link: sec.link, items: sec.items }, level)
      }
      return [B('oxCardGrid', { head: head(sec.title, sec.intro, sec.link), source: 'news', limit: sec.limit || 4, category: sec.category, columns: cols(sec.limit || 4) })]
    case 'events': {
      const h = head(sec.title, sec.intro, sec.link)
      const more = (sec.links || []).filter((l) => l.url)
      const extra = more.length ? [B('oxLinkList', { style: 'textLinks', items: more.map((l) => ({ id: id(), ...lnk(l), icon: 'chevron-right' })) })] : []
      if (!sec.items?.length) return [B('oxEventList', { head: h, source: sec.past ? 'past' : 'upcoming', limit: sec.limit || 6, category: sec.category, showImages: true, layout: sec.layout || 'list' }), ...extra]
      return [
        B('oxEventList', {
          head: h,
          source: 'manual',
          showImages: true,
          layout: sec.layout || 'list',
          items: sec.items.map((e) => {
            const parsed = (e.date || '').match(/([A-Za-z]{3,})\.?\s+(\d{1,2})/)
            return {
              id: id(),
              day: e.day || parsed?.[2] || '',
              month: (e.month || parsed?.[1] || '').replace(/\.$/, '').slice(0, 3),
              title: e.title,
              url: e.url,
              newTab: e.newTab,
              text: e.text,
              image: e.image,
              tags: e.tags?.length ? e.tags.map((x) => ({ id: id(), label: x.label, url: x.url })) : undefined,
              meta: defined([
                e.date && { id: id(), icon: 'calendar', text: e.date },
                e.time && { id: id(), icon: 'clock', text: e.time },
                e.place && { id: id(), icon: 'map-pin', text: e.place },
                ...(e.meta || []).map((x) => ({ id: id(), icon: 'info', text: x })),
              ]),
            }
          }),
        }),
        ...extra,
      ]
    }
    case 'embed':
      return [B('oxVideo', { sourceType: 'embed', embedUrl: sec.src, playLabel: sec.title || 'Embedded content', caption: sec.title, layout: 'full' })]
    case 'columns': {
      const heading0 = sec.heading ? [B('oxHeading', { text: sec.heading, level: 'h2' })] : []
      const navSections = (): Section[] =>
        sec.nav
          ? [
              ...(sec.nav.links.length ? [{ kind: 'links', title: sec.nav.title, items: sec.nav.links.flatMap((l) => [l, ...(l.children || [])]) } as Section] : []),
              ...(sec.nav.toc?.links.length ? [{ kind: 'links', title: sec.nav.toc.title, items: sec.nav.toc.links } as Section] : []),
            ]
          : []
      if (level > 0) return [...heading0, ...sectionsToOx(sec.main, level), ...sectionsToOx([...sec.aside, ...navSections()], level)]
      const toc = sec.nav?.toc?.links.filter((l) => l.url) || []
      const nav = sec.nav?.links.length
        ? [
            B('oxSidenav', {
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
              ...(toc.length ? { showToc: true, tocTitle: sec.nav.toc?.title || 'On this page', tocItems: toc.map((l) => ({ id: id(), label: l.label || l.url, url: l.url })) } : {}),
            }),
          ]
        : sectionsToOx(navSections(), 1)
      const aside = [...nav, ...sectionsToOx(sec.aside, 1)]
      if (!aside.length) return [...heading0, ...sectionsToOx(sec.main, 0)]
      return [
        B('oxColumns', {
          head: level === 0 && sec.heading ? head(sec.heading) : undefined,
          layout: nav.length || sec.asideSide === 'left' ? 'sidebar' : sec.layout || 'wide',
          mainTag: 'div',
          asideLabel: nav.length ? 'Section navigation' : undefined,
          main: [...(level > 0 ? heading0 : []), ...sectionsToOx(sec.main, 1)],
          aside,
        }),
      ]
    }
    case 'profile':
      return [
        B('oxProfile', {
          image: sec.image,
          name: sec.name,
          nameLevel: 'h2',
          role: sec.role,
          tags: (sec.tags || []).map((t) => ({ id: id(), label: t.label, url: t.url })),
          contact: (sec.contact || []).map((c) => ({ id: id(), icon: metaIcon(c.url), text: c.label, url: c.url })),
          bio: portableRich(sec.bio, 'ox'),
          buttons: (sec.buttons || []).filter((l) => l.url).map((l) => ({ id: id(), ...lnk(l), style: 'primary', icon: 'chevron-right' })),
        }),
      ]
    case 'contacts':
      return [
        B('oxContactCards', {
          head: head(sec.title, sec.intro),
          variant: sec.items.some((c) => c.value) ? 'contact' : 'feature',
          columns: sec.items.length % 4 === 0 ? '4' : '3',
          items: sec.items.map((c) => ({ id: id(), icon: c.icon && ICONS.has(c.icon) ? c.icon : metaIcon(c.url), title: c.title, value: c.value || (c.url && !c.text ? c.url : undefined), valueUrl: c.url, text: c.text })),
        }),
      ]
    case 'select':
      return sec.options.length ? [B('oxLinkGrid', { title: sec.title || '', links: sec.options.filter((o) => o.url).map((o) => ({ id: id(), ...lnk(o) })) })] : []
    case 'divider':
      return []
    default:
      return []
  }
}
