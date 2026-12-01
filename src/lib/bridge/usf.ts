/**
 * Template 1 (USF) adapter: `pages.layout` blocks ⇄ canonical sections.
 * Field names follow src/blocks/*.ts; output blocks are what src/components/blocks/render*.tsx read.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { hasContent, heading, heroExtras, heroFlat, isRich, joinRich, linesRich, portableRich, rich, richFromText } from './rich'
import type { Card, EventItem, HeroSlide, Link, NavLink, Section } from './types'
import { a, button, defined, id, link, links, m, s, statValue, tagLinks, uniqueLinks, withKicker } from './util'

/* ============================================================================================
 * USF → sections
 * ========================================================================================== */
export function usfToSections(blocks: unknown): Section[] {
  return a(blocks).flatMap((b) => usfBlock(b))
}

function usfBlock(b: any): Section[] {
  if (!b || typeof b !== 'object') return []
  switch (b.blockType) {
    /* heroes */
    case 'heroBanner': {
      const slides = a(b.slides)
        .map((sl: any) => ({ image: m(sl.image), heading: s(sl.heading), text: s(sl.text), link: button(sl.linkLabel, sl.linkUrl) }))
        .filter((sl) => sl.image)
      const video = b.mediaType === 'carousel' ? undefined : m(b.video)
      return [
        {
          kind: 'hero',
          style: 'feature',
          title: s(b.badge) || s(b.headline),
          text: s(b.subheadline),
          image: m(b.poster) || (video ? undefined : slides[0]?.image),
          video,
          slides: b.mediaType === 'carousel' ? slides : undefined,
          // Template 1 shows a hero button only when it has both a label and a URL
          buttons: defined([button(b.primaryButtonText, b.primaryButtonUrl), button(b.secondaryButtonText, b.secondaryButtonUrl)]),
        },
      ]
    }
    case 'interiorHero':
      return [{ kind: 'hero', style: 'page', title: s(b.title), text: s(b.tagline), image: m(b.image), mobileImage: m(b.mobileImage) }]
    case 'mediaHero':
      return [
        {
          kind: 'hero',
          style: 'feature',
          // hiddenTitle is screen-reader only in Template 1, so it stays hidden
          title: s(b.heading),
          srTitle: s(b.hiddenTitle) || undefined,
          text: s(b.text),
          image: m(b.image),
          video: b.mediaKind === 'video' ? m(b.video) : undefined,
          embedUrl: b.mediaKind === 'iframe' ? s(b.embedUrl) || undefined : undefined,
          buttons: links(b.links),
        },
      ]

    /* layouts */
    case 'sidebarPageLayout': {
      const nav: NavLink[] = a(b.sidebarLinks)
        .filter((l: any) => s(l?.url) && s(l?.label))
        .map((l: any) => ({ label: s(l.label), url: s(l.url), current: Boolean(l.isActive) }))
      const main = usfToSections(b.main)
      const aside = usfToSections(b.sidebar)
      if (!nav.length && !aside.length) return [...(s(b.mainHeading) ? [{ kind: 'heading', text: s(b.mainHeading) } as Section] : []), ...main]
      return [
        {
          kind: 'columns',
          heading: s(b.mainHeading),
          nav: nav.length ? { title: s(b.sidebarTitle), links: nav } : undefined,
          main,
          aside,
        },
      ]
    }
    case 'fullContent':
    case 'contentBand':
      return usfToSections(b.blocks)
    case 'twoColumn':
      return a(b.columns).flatMap((c: any) => usfToSections(c?.blocks))

    /* prose */
    case 'richText':
      return isRich(b.content) && hasContent(b.content) ? [{ kind: 'prose', body: portableRich(b.content, 'ox') }] : []
    case 'divider':
      return [{ kind: 'divider' }]
    case 'stylizedHeader':
      return s(b.text) ? [{ kind: 'heading', text: s(b.text), level: b.level === 'h3' ? 'h3' : 'h2', anchor: s(b.anchorId) || undefined }] : []
    case 'blockquote':
      return s(b.text) ? [{ kind: 'quote', text: s(b.text), cite: s(b.attribution) }] : []
    case 'calloutText':
      return [{ kind: 'notice', title: s(b.heading), body: portableRich(b.body, 'ox'), tone: 'info' }]

    /* media */
    case 'mediaImage':
    case 'imageBanner':
      return m(b.image) ? [{ kind: 'image', image: m(b.image), caption: s(b.caption) || undefined, url: s(b.linkUrl) || undefined }] : []
    case 'featureBanner':
      return m(b.image) ? [{ kind: 'image', image: m(b.image), caption: s(b.text), url: s(b.url) || undefined }] : []
    case 'embed':
      return s(b.src) ? [embedOrVideo(s(b.title), s(b.src), Number(b.height) || undefined)] : []
    case 'imageGrid':
      return [
        {
          kind: 'gallery',
          items: a(b.items)
            .filter((it: any) => m(it.image))
            .map((it: any) => ({ image: m(it.image), caption: s(it.caption), url: s(it.linkUrl) || undefined, label: s(it.linkLabel) || undefined })),
        },
      ]
    case 'rotator':
      return [{ kind: 'gallery', items: a(b.slides).filter((it: any) => m(it.image)).map((it: any) => ({ image: m(it.image), caption: s(it.caption), url: s(it.url) || undefined })) }]

    /* text + image */
    case 'snippetCallout': {
      const body = portableRich(b.body, 'ox')
      const ls = links(b.links)
      const titleUrl = s(b.headingUrl) || undefined
      // a linked heading with no other links becomes the section's "Learn more" link
      const own = titleUrl && !ls.length ? [link('Learn more', titleUrl)!] : []
      if (!m(b.image)) return [{ kind: 'prose', title: s(b.heading), body, buttons: [...own, ...ls] }]
      return [{ kind: 'feature', title: s(b.heading), titleUrl, body, image: m(b.image), imageSide: b.reverse ? 'left' : 'right', link: own[0] || ls[0], links: own.length ? [] : ls.slice(1) }]
    }
    case 'secondaryContent':
      return [{ kind: 'feature', title: s(b.heading), body: portableRich(b.body, 'ox'), image: m(b.image), imageSide: 'left', link: link('Read more', b.url, b.newTab) }]
    case 'highlightedContent': {
      const title = [s(b.headingLine1), s(b.heading)].filter(Boolean).join(' ')
      const btn = link(b.buttonLabel, b.buttonUrl || b.headingUrl, b.newTab)
      if (!m(b.image)) return [{ kind: 'cta', title, text: s(b.text), button: btn, dark: b.variant === 'dark' }]
      return [{ kind: 'feature', title, body: richFromText(b.text), image: m(b.image), imageSide: b.reverse ? 'left' : 'right', link: btn, dark: b.variant !== 'light' }]
    }
    case 'builtForFuture':
      return [{ kind: 'feature', title: s(b.headline), body: richFromText(b.body), image: m(b.image), imageSide: 'left', link: link(b.buttonText, b.buttonUrl), links: links(b.links), dark: true }]
    case 'oneUsf': {
      const imgs = a(b.images).map((i: any) => m(i?.image)).filter(Boolean)
      const out: Section[] = [{ kind: 'feature', title: s(b.heading), body: richFromText(b.quote), image: imgs[0], imageSide: 'left', links: links(b.links) }]
      if (imgs.length > 1) out.push({ kind: 'gallery', items: imgs.slice(1).map((image) => ({ image })) })
      return out
    }
    case 'momentStartsNow':
      return [{ kind: 'feature', title: s(b.headline), body: richFromText(b.subtitle), image: m(b.image), imageSide: 'right', links: links(b.socialLinks) }]

    /* tiles, cards, widgets */
    case 'ctaGrid':
      return [
        {
          kind: 'cards',
          title: b.hideHeading === false ? s(b.heading) : undefined,
          style: 'text',
          items: a(b.items).filter((it: any) => s(it.headline)).map((it: any) => ({ title: s(it.headline), text: s(it.text), url: s(it.url) || undefined, newTab: Boolean(it.newTab) })),
        },
      ]
    case 'widgetRegion': {
      const out: Section[] = []
      if (s(b.heading) && !b.hideHeading) out.push({ kind: 'heading', text: s(b.heading) })
      for (const w of a(b.widgets)) {
        const name = s(w?.name)
        if (w?.type === 'buttons') {
          if (name) out.push({ kind: 'heading', text: name, level: 'h3' })
          out.push({ kind: 'buttons', items: links(w.buttons) })
        } else if (w?.type === 'feature') {
          // widget name is the visible heading above the image; keep it when the caption is different text
          if (name && s(w.featureText) && s(w.featureText) !== name) out.push({ kind: 'heading', text: name, level: 'h3' })
          if (m(w.image)) out.push({ kind: 'image', image: m(w.image), caption: s(w.featureText) || name, url: s(w.imageUrl) || s(w.nameUrl).replace(/^javascript:.*/i, '') || undefined })
        } else if (w?.type === 'news') {
          out.push({
            kind: 'cards',
            title: name,
            link: link('View all', w.nameUrl),
            items: a(w.items).filter((it: any) => s(it.title)).map((it: any) => ({ title: s(it.title), text: s(it.summary), image: m(it.image), url: s(it.url) || undefined, newTab: Boolean(it.newTab) })),
          })
        } else {
          out.push({ kind: 'prose', title: name, body: portableRich(w?.body, 'ox'), buttons: defined([link(w?.buttonLabel, w?.buttonUrl)]) })
        }
      }
      return out
    }
    case 'featureRegion': {
      const out: Section[] = []
      const slides = a(b.slides).filter((it: any) => m(it.image))
      if (slides.length) out.push({ kind: 'gallery', items: slides.map((it: any) => ({ image: m(it.image), caption: s(it.text), url: s(it.url) || undefined })) })
      const ctas = a(b.ctas).filter((it: any) => s(it.headline))
      if (ctas.length) out.push({ kind: 'cards', title: s(b.widgetName), style: 'text', items: ctas.map((it: any) => ({ title: s(it.headline), text: s(it.text), url: s(it.url) || undefined, newTab: Boolean(it.newTab) })) })
      else if (a(b.newsItems).length) out.push({ kind: 'links', title: s(b.widgetName), items: links(a(b.newsItems).map((n: any) => ({ label: n.title, url: n.url, newTab: n.newTab }))) })
      return out
    }
    case 'infoSection':
      return [{ kind: 'links', title: s(b.heading), intro: s(b.description), items: a(b.items).map((it: any) => ({ ...link(it.label, it.url, it.newTab), badge: s(it.badge) || undefined })).filter((l: any) => l.url) }]
    case 'buttonRow':
      return [{ kind: 'buttons', items: links(b.buttons), centered: Boolean(b.centered) }]
    case 'audienceGateway':
      return [{ kind: 'select', title: s(b.title), buttonLabel: s(b.buttonLabel), options: links(b.options) }]
    case 'trendingHighlights':
      return [
        {
          kind: 'cards',
          title: s(b.heading),
          items: a(b.cards).filter((c: any) => s(c.title)).map((c: any) => ({ title: s(c.title), text: s(c.excerpt), kicker: s(c.badge), image: m(c.image), url: s(c.linkUrl) || undefined, newTab: Boolean(c.newTab) })),
        },
      ]
    case 'statsCounter':
      return [{ kind: 'stats', title: s(b.heading), image: m(b.backgroundImage), items: a(b.stats).filter((x: any) => s(x.value)).map((x: any) => ({ value: s(x.value), label: s(x.label), note: s(x.description) || undefined })) }]
    case 'liveLife':
      return [
        {
          kind: 'cards',
          title: s(b.heading),
          intro: s(b.subtitle),
          link: b.showButton === false ? undefined : link(b.buttonText, b.buttonUrl),
          items: a(b.cards).filter((c: any) => s(c.title)).map((c: any) => ({ title: s(c.title), image: m(c.image), video: s(c.videoUrl) || undefined, url: s(c.videoUrl) || undefined })),
        },
      ]
    case 'profileCards':
      return [
        {
          kind: 'cards',
          style: 'person',
          title: s(b.heading),
          intro: s(b.subtitle),
          link: b.showViewAll ? link(b.viewAllText, b.viewAllUrl) : undefined,
          columns: (['2', '3', '4'].includes(b.columns) ? b.columns : undefined) as '2' | '3' | '4' | undefined,
          items: a(b.cards).filter((c: any) => s(c.name)).map((c: any) => ({ title: s(c.name), role: s(c.role), text: s(c.bio) || s(c.subtitle), kicker: s(c.badge), image: m(c.image), url: c.showLink === false ? undefined : s(c.linkUrl) || undefined, newTab: Boolean(c.isExternal) })),
        },
      ]
    case 'directoryGrid':
      return [
        ...(s(b.heading) ? [{ kind: 'heading', text: s(b.heading) } as Section] : []),
        ...a(b.groups).map(
          (g: any): Section => ({
            kind: 'links',
            title: s(g.heading) || s(g.title) || s(g.badge),
            items: a(g.items).map((it: any) => link(it.label, it.url, it.isExternal)).filter(Boolean) as Link[],
            style: 'grid',
            more: g.showViewAll ? link(g.viewAllText, g.viewAllUrl, g.viewAllNewTab) : undefined,
          }),
        ),
      ]
    case 'ebookCatalog':
      return [
        {
          kind: 'cards',
          title: s(b.heading),
          intro: s(b.subheading),
          items: a(b.items).filter((it: any) => s(it.title)).map((it: any) => ({ title: s(it.title), text: s(it.description), kicker: s(it.category), image: m(it.coverImage), url: s(it.readUrl) || s(it.downloadUrl) || undefined, newTab: Boolean(it.readNewTab) })),
        },
      ]

    /* tables, lists, feeds */
    case 'dataTable':
      return [
        {
          kind: 'table',
          columns: a(b.headers).map((h: any) => s(h?.text)),
          rows: a(b.rows).map((r: any) => a(r?.cells).map((c: any) => ({ text: s(c?.text), url: s(c?.url) || undefined }))),
          rowHeaders: a(b.rows).some((r: any) => a(r?.cells)[0]?.isHeader),
        },
      ]
    case 'dateList':
      return [{ kind: 'events', items: a(b.items).filter((it: any) => s(it.heading)).map((it: any): EventItem => ({ title: s(it.heading), url: s(it.url) || undefined, month: s(it.monthAbbr), monthFull: s(it.monthFull), day: s(it.day), text: s(it.summary) })) }]
    case 'eventsFeed': {
      const manual = a(b.manualEvents).filter((e: any) => s(e.title)).map((e: any): EventItem => ({ title: s(e.title), date: s(e.dateString), time: s(e.timeString), url: s(e.url) || undefined }))
      return [{ kind: 'events', title: s(b.heading), limit: Number(b.maxEvents) || 3, link: link(b.viewAllText, b.viewAllUrl), links: links(b.links), items: manual.length ? manual : undefined }]
    }
    case 'featuredNews': {
      const cards: Card[] = a(b.cards).filter((c: any) => s(c.title)).map((c: any) => ({ title: s(c.title), kicker: s(c.category), image: m(c.image), url: s(c.url) || undefined, newTab: Boolean(c.isExternal) }))
      return [{ kind: 'news', title: s(b.heading), limit: Number(b.maxArticles) || 4, link: b.showViewAll === false ? undefined : link(b.viewAllText, b.viewAllUrl), items: cards.length ? cards : undefined }]
    }
    case 'newsUpdates':
      return [{ kind: 'news', title: s(b.heading), intro: s(b.subheading), limit: Number(b.leftMaxItems) || 4 }]
    case 'accordion':
      return [
        {
          kind: 'accordion',
          items: a(b.items)
            .filter((it: any) => s(it.title))
            .map((it: any) => ({ title: s(it.title), open: Boolean(it.startOpen), children: usfToSections(it.blocks) })),
        },
      ]
    default:
      return []
  }
}

/** A YouTube / Vimeo URL is a video; anything else (maps, forms …) stays a generic embed. */
export function embedOrVideo(title: string, src: string, height?: number): Section {
  return /youtu\.?be|vimeo\.com/i.test(src) ? { kind: 'video', title, embedUrl: src } : { kind: 'embed', title, src, height }
}

/* ============================================================================================
 * sections → USF
 * ========================================================================================== */

/** Blocks that carry their own full-width wrapper; everything else is grouped into a fullContent area. */
const TOP_LEVEL = new Set([
  'heroBanner',
  'interiorHero',
  'mediaHero',
  'sidebarPageLayout',
  'fullContent',
  'trendingHighlights',
  'statsCounter',
  'featuredNews',
  'eventsFeed',
  'audienceGateway',
  'profileCards',
  'liveLife',
  'builtForFuture',
  'highlightedContent',
  'ebookCatalog',
])

const row = (label?: string, url?: string, newTab?: boolean) => ({ id: id(), label: label || url || '', url: url || '', newTab: Boolean(newTab) })

const youtubeEmbed = (url: string) => {
  const yt = url.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{6,})/)
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`
  return url
}

/** Rich text for Template 1 (heading prefixed when the target block has no title field). */
const prose = (title: string | undefined, body: unknown) => joinRich(title ? rich([heading(title)]) : undefined, portableRich(body, 'usf'))

/**
 * Sections → Template 1 page layout. `nested` = inside a column / accordion panel (no grouping
 * into fullContent, heroes become headings).
 */
export function sectionsToUsf(sections: Section[], nested = false): any[] {
  const blocks = sections.flatMap((sec) => usfFrom(sec, nested))
  if (nested) return blocks
  // Group consecutive in-flow blocks into one full-width content area (like the imported proto pages).
  const out: any[] = []
  let group: any[] | null = null
  for (const b of blocks) {
    if (TOP_LEVEL.has(b.blockType)) {
      group = null
      out.push(b)
    } else {
      if (!group) {
        group = []
        out.push({ id: id(), blockType: 'fullContent', blocks: group })
      }
      group.push(b)
    }
  }
  return out
}

/** "kicker — text — role …" in one line for Template 1 fields that are plain text. */
const line = (...parts: (string | undefined)[]) => parts.filter((p) => p && p.trim()).join(' — ') || undefined
/** Card small print (kicker / role / meta / tag labels) that a Template 1 card has no field for. */
const cardExtra = (c: Card, kicker = true, role = true) => line(kicker ? c.kicker : undefined, role ? c.role : undefined, c.text, ...(c.meta || []), (c.tags || []).map((t) => t.label).join(' · '))

function usfFrom(sec: Section, nested: boolean): any[] {
  const B = (blockType: string, data: Record<string, unknown>) => ({ id: id(), blockType, ...data })
  const buttonRow = (ls: (Link | undefined)[], centered?: boolean) => {
    const v = uniqueLinks(ls)
    return v.length ? [B('buttonRow', { buttons: v.map((l) => row(l.label, l.url, l.newTab)), centered })] : []
  }
  /** a button row under a full-width band (outside it, like the home page) */
  const bandButtons = (ls: (Link | undefined)[]) => {
    const v = buttonRow(ls, true)
    return v.length && !nested ? [B('fullContent', { flush: true, blocks: v })] : v
  }
  const extras = (r: unknown) => (r && hasContent(r) ? [B('richText', { content: portableRich(r, 'usf') })] : [])
  switch (sec.kind) {
    case 'hero': {
      if (nested) return sectionsToUsf(heroFlat(sec), true)
      const rest = (has: Parameters<typeof heroExtras>[1]) => extras(heroExtras(sec, has))
      if (sec.style !== 'feature') {
        return [
          B('interiorHero', { variant: 'sectionHero', title: sec.title || '', tagline: sec.text, image: sec.image || sec.slides?.[0]?.image, mobileImage: sec.mobileImage, overlay: true, alignment: 'left' }),
          ...buttonRow(sec.buttons || []),
          ...rest({}),
        ]
      }
      const [b1, b2] = sec.buttons || []
      if (sec.embedUrl) {
        return [
          B('mediaHero', { mediaKind: 'iframe', embedUrl: youtubeEmbed(sec.embedUrl), image: sec.image, heading: sec.title, hiddenTitle: sec.srTitle, text: sec.text, links: (sec.buttons || []).map((l) => row(l.label, l.url, l.newTab)), overlay: true }),
          ...rest({}),
        ]
      }
      const slides = sec.slides?.length ? sec.slides : sec.image && !sec.video ? [{ image: sec.image } as HeroSlide] : []
      // Template 1 slides have one link: second buttons of the slides follow the hero as a button row
      const own = new Set([b1?.url, b2?.url])
      const secondary = slides.map((sl) => sl.secondary).filter((l) => l?.url && !own.has(l.url))
      const more = (sec.buttons || []).slice(2)
      return [
        B('heroBanner', {
          badge: sec.title,
          subheadline: sec.text,
          mediaType: sec.video ? 'video' : 'carousel',
          heroHeight: 'large',
          video: sec.video,
          poster: sec.image,
          slides: slides.map((sl) => ({ id: id(), image: sl.image, heading: sl.heading, text: withKicker(sl.kicker, sl.text), linkLabel: sl.link?.label, linkUrl: sl.link?.url, position: 'center' })),
          slideInterval: 6,
          primaryButtonText: b1?.label,
          primaryButtonUrl: b1?.url,
          secondaryButtonText: b2?.label,
          secondaryButtonUrl: b2?.url,
        }),
        ...buttonRow([...more, ...secondary]),
        ...rest({}),
      ]
    }
    case 'heading':
      return [B('stylizedHeader', { text: sec.text, level: sec.level || 'h2', anchorId: sec.anchor })]
    case 'prose': {
      const content = prose(sec.title, sec.body)
      const out: any[] = content && hasContent(content) ? [B('richText', { content })] : []
      if (sec.buttons?.length) out.push(B('buttonRow', { buttons: sec.buttons.map((l) => row(l.label, l.url, l.newTab)) }))
      return out
    }
    case 'image':
      return [B('mediaImage', { image: sec.image, size: 'large', align: 'none', caption: sec.caption, linkUrl: sec.url, centered: true })]
    case 'gallery': {
      const out: any[] = []
      if (sec.title) out.push(B('stylizedHeader', { text: sec.title, level: 'h2' }))
      if (sec.intro) out.push(B('richText', { content: richFromText(sec.intro) }))
      out.push(
        B('imageGrid', {
          kind: 'imageGrid',
          columns: sec.items.length % 3 === 0 || sec.items.length > 4 ? '3' : sec.items.length === 4 ? '4' : '2',
          items: sec.items.map((it) => ({ id: id(), image: it.large || it.image, caption: it.caption, linkLabel: it.url ? it.label || 'Learn more' : undefined, linkUrl: it.url })),
        }),
      )
      return out
    }
    case 'video': {
      const out: any[] = []
      if (sec.title) out.push(B('stylizedHeader', { text: sec.title, level: 'h3' }))
      if (sec.body && hasContent(sec.body)) out.push(B('richText', { content: portableRich(sec.body, 'usf') }))
      else if (sec.text) out.push(B('richText', { content: richFromText(sec.text) }))
      if (sec.embedUrl) {
        out.push(B('embed', { title: sec.title || sec.caption || 'Video', src: youtubeEmbed(sec.embedUrl), height: 400, wrap: true }))
        if (sec.caption && sec.title) out.push(B('richText', { content: richFromText(sec.caption) }))
      } else if (sec.file?.url) out.push(B('mediaHero', { mediaKind: 'video', video: sec.file, image: sec.poster, heading: sec.caption, overlay: false }))
      else if (sec.poster) out.push(B('mediaImage', { image: sec.poster, size: 'large', caption: sec.caption, centered: true }))
      const plainTags = (sec.tags || []).filter((t) => !t.url).map((t) => t.label)
      if (plainTags.length) out.push(B('richText', { content: richFromText(plainTags.join(' · ')) }))
      out.push(...buttonRow([sec.transcript, ...tagLinks(sec.tags)]))
      return out
    }
    case 'quote':
      return [B('blockquote', { text: sec.text, attribution: sec.cite })]
    case 'quotes': {
      // portraits → profile cards (portrait, name, role, the quote as text); otherwise one quote block each
      if (sec.items.some((q) => q.image)) {
        return usfFrom({ kind: 'cards', style: 'person', title: sec.title, intro: sec.intro, link: sec.link, items: sec.items.map((q) => ({ title: q.name || q.role || 'Quote', role: q.name ? q.role : undefined, text: `“${q.text}”`, image: q.image })) }, nested)
      }
      return [
        ...(sec.title ? [B('stylizedHeader', { text: sec.title, level: 'h2' })] : []),
        ...(sec.intro ? [B('richText', { content: richFromText(sec.intro) })] : []),
        ...sec.items.map((q) => B('blockquote', { text: q.text, attribution: [q.name, q.role].filter(Boolean).join(', ') || undefined })),
        ...buttonRow([sec.link]),
      ]
    }
    case 'notice':
      return [B('calloutText', { heading: sec.title, body: portableRich(sec.body, 'usf'), green: sec.tone !== 'warning' && sec.tone !== 'error' })]
    case 'feature': {
      const ls = [...(sec.link ? [sec.link] : []), ...(sec.links || [])]
      const body = joinRich(sec.kicker ? richFromText(sec.kicker) : undefined, sec.body, linesRich(sec.contact || []))
      if (!sec.image) return usfFrom({ kind: 'prose', title: sec.title, body, buttons: ls }, nested)
      return [
        B('snippetCallout', {
          heading: sec.title,
          headingUrl: sec.titleUrl,
          headingLevel: 'h2',
          body: portableRich(body, 'usf'),
          links: ls.map((l) => row(l.label, l.url, l.newTab)),
          image: sec.image,
          reverse: sec.imageSide === 'left',
        }),
      ]
    }
    case 'cards': {
      const items = sec.items
      // linked tags have no place on a Template 1 card: they follow the cards as buttons
      const tagButtons = items.flatMap((c) => tagLinks(c.tags))
      if (tagButtons.length) return [...usfFrom({ ...sec, items: items.map((c) => ({ ...c, tags: c.tags?.filter((t) => !t.url) })) }, nested), ...buttonRow(tagButtons)]
      if (sec.style === 'person') {
        return [
          B('profileCards', {
            heading: sec.title,
            subtitle: sec.intro,
            headingAlignment: 'left',
            columns: sec.columns || (items.length % 3 === 0 ? '3' : items.length >= 4 ? '4' : '3'),
            showViewAll: Boolean(sec.link?.url),
            viewAllText: sec.link?.label,
            viewAllUrl: sec.link?.url,
            cards: items.map((c) => ({ id: id(), name: c.title, role: c.role, bio: cardExtra(c, false, false), badge: c.kicker, image: c.image, showLink: Boolean(c.url || c.video), linkLabel: c.linkLabel || 'View profile', linkUrl: c.url || c.video, isExternal: c.newTab })),
          }),
        ]
      }
      if (items.length && items.every((c) => c.video) && items.some((c) => c.image) && items.every((c) => !cardExtra(c))) {
        return [
          B('liveLife', {
            heading: sec.title,
            subtitle: sec.intro,
            showButton: Boolean(sec.link?.url),
            buttonText: sec.link?.label,
            buttonUrl: sec.link?.url,
            cards: items.map((c) => ({ id: id(), title: c.title, image: c.image, videoUrl: youtubeEmbed(c.video || '') })),
          }),
        ]
      }
      if (!items.some((c) => c.image)) {
        // text-only cards → CTA tiles
        const out: any[] = []
        if (sec.title) out.push(B('stylizedHeader', { text: sec.title, level: 'h2' }))
        if (sec.intro) out.push(B('richText', { content: richFromText(sec.intro) }))
        out.push(B('ctaGrid', { hideHeading: true, variant: 'standard', items: items.map((c) => ({ id: id(), headline: c.title, text: cardExtra(c), url: c.url || c.video, newTab: c.newTab })) }))
        if (sec.link?.url) out.push(B('buttonRow', { buttons: [row(sec.link.label, sec.link.url, sec.link.newTab)] }))
        return out
      }
      const out: any[] = [
        ...(sec.intro && !nested ? [B('fullContent', { flush: true, blocks: [B('richText', { content: richFromText(sec.intro) })] })] : sec.intro ? [B('richText', { content: richFromText(sec.intro) })] : []),
        B('trendingHighlights', {
          // same band the home page uses for this block (its heading style is white-on-colour)
          backgroundColor: 'usfgreen',
          textColor: 'white',
          heading: sec.title,
          cards: items.map((c) => ({ id: id(), badge: c.kicker, title: c.title, excerpt: cardExtra(c, false), image: c.image, linkUrl: c.url || c.video || '#', newTab: c.newTab })),
        }),
      ]
      out.push(...bandButtons([sec.link]))
      return out
    }
    case 'stats':
      // the stat styles are white-on-colour: use the theme primary band, as the home page does
      return [
        // statsCounter has no intro: title + intro go above it
        ...(sec.intro && sec.title ? [B('stylizedHeader', { text: sec.title, level: 'h2' })] : []),
        ...(sec.intro ? [B('richText', { content: richFromText(sec.intro) })] : []),
        B('statsCounter', {
          backgroundColor: 'usfgreen',
          textColor: 'white',
          ...(sec.image?.url ? { backgroundImage: sec.image, backgroundOverlay: 'dark' } : {}),
          heading: sec.intro ? undefined : sec.title,
          stats: sec.items.map((x) => ({ id: id(), value: statValue(x), label: x.label, description: x.note })),
        }),
        ...bandButtons([sec.button, sec.link]),
      ]
    case 'links': {
      if (!sec.items.length && !sec.title) return []
      const info = (heading: string, items: (Link & { badge?: string })[], description?: string) =>
        B('infoSection', { heading, description, items: items.map((l: any) => ({ ...row(l.label, l.url, l.newTab), badge: l.badge })) })
      if (sec.style === 'az' && sec.groups?.length) {
        return [
          ...(sec.title ? [B('stylizedHeader', { text: sec.title, level: 'h2' })] : []),
          ...sec.groups.map((g, i) => info(g.title, i === sec.groups!.length - 1 && sec.more ? [...g.items, sec.more] : g.items, i === 0 ? sec.intro : undefined)),
        ]
      }
      return [info(sec.title || '', [...sec.items, ...(sec.more ? [sec.more] : [])], sec.intro)]
    }
    case 'buttons':
      return sec.items.length ? [B('buttonRow', { buttons: sec.items.map((l) => row(l.label, l.url, l.newTab)), centered: sec.centered })] : []
    case 'cta': {
      if (sec.video?.url && !nested) {
        // a CTA band with a background video → the landing hero (video, heading, text, call-to-action links)
        return [B('mediaHero', { mediaKind: 'video', video: sec.video, image: sec.image, heading: sec.title, text: sec.text, links: uniqueLinks([sec.button, sec.secondary]).map((l) => row(l.label, l.url, l.newTab)), overlay: true })]
      }
      return [
        B('highlightedContent', { variant: sec.dark ? 'dark' : 'default', heading: sec.title, text: sec.text, buttonLabel: sec.button?.label, buttonUrl: sec.button?.url, newTab: sec.button?.newTab, image: sec.image }),
        ...buttonRow([sec.button ? sec.secondary : undefined, ...(sec.button ? [] : [sec.secondary])]),
      ]
    }
    case 'accordion': {
      const out: any[] = []
      if (sec.title) out.push(B('stylizedHeader', { text: sec.title, level: 'h2' }))
      if (sec.intro && hasContent(sec.intro)) out.push(B('richText', { content: portableRich(sec.intro, 'usf') }))
      out.push(
        B('accordion', {
          items: sec.items.map((it) => ({
            id: id(),
            title: it.title,
            startOpen: Boolean(it.open),
            blocks: [...(it.body && hasContent(it.body) ? [B('richText', { content: portableRich(it.body, 'usf') })] : []), ...sectionsToUsf(it.children || [], true)],
          })),
        }),
      )
      return out
    }
    case 'tabs':
      // Template 1 has no tabs: each tab becomes a collapsible panel (first one open).
      return [
        ...(sec.title ? [B('stylizedHeader', { text: sec.title, level: 'h2' })] : []),
        B('accordion', {
          items: sec.items.map((t, i) => ({
            id: id(),
            title: t.label,
            startOpen: i === 0,
            blocks: [...(t.body && hasContent(t.body) ? [B('richText', { content: portableRich(t.body, 'usf') })] : []), ...sectionsToUsf(t.children, true)],
          })),
        }),
      ]
    case 'table':
      return [
        B('dataTable', {
          striped: true,
          headers: sec.columns.map((t) => ({ id: id(), text: t })),
          rows: sec.rows.map((r) => ({ id: id(), cells: r.map((c, i) => ({ id: id(), text: c.text, url: c.url, isHeader: Boolean(sec.rowHeaders && i === 0) })) })),
        }),
        ...(sec.caption ? [B('richText', { content: richFromText(sec.caption) })] : []),
      ]
    case 'news':
      if (sec.items?.some((c) => c.text || c.meta?.length || c.tags?.length)) {
        // Template 1 news cards have no summary: cards that carry one become image cards
        return usfFrom({ kind: 'cards', title: sec.title, intro: sec.intro, link: sec.link, items: sec.items }, nested)
      }
      return [
        ...(sec.intro ? [B('richText', { content: richFromText(sec.intro) })] : []),
        B('featuredNews', {
          heading: sec.title,
          showViewAll: Boolean(sec.link?.url),
          viewAllText: sec.link?.label,
          viewAllUrl: sec.link?.url,
          maxArticles: sec.limit || 4,
          cards: (sec.items || []).map((c) => ({ id: id(), title: c.title, category: c.kicker, image: c.image, url: c.url, isExternal: c.newTab })),
        }),
      ]
    case 'events': {
      const manual = (sec.items || []).map((e) => {
        const parsed = (e.date || '').match(/([A-Za-z]{3,})\.?\s+(\d{1,2})/)
        return { ...e, day: e.day || parsed?.[2], month: e.month || parsed?.[1] }
      })
      const intro = sec.intro ? [B('richText', { content: richFromText(sec.intro) })] : []
      if (manual.some((e) => e.image?.url)) {
        // Template 1 date lists have no pictures: events with one become image cards (date line as the badge)
        const when = (e: EventItem) => [e.date || [e.day, e.month].filter(Boolean).join(' '), e.time, e.place].filter(Boolean).join(' · ')
        return [
          ...usfFrom({ kind: 'cards', title: sec.title, intro: sec.intro, link: sec.link, items: manual.map((e) => ({ title: e.title, kicker: when(e) || undefined, text: e.text, image: e.image, url: e.url, newTab: e.newTab, meta: e.meta, tags: e.tags })) }, nested),
          ...buttonRow(sec.links || []),
        ]
      }
      if (manual.length && manual.every((e) => e.day && e.month)) {
        return [
          ...(sec.title ? [B('stylizedHeader', { text: sec.title, level: 'h2' })] : []),
          ...intro,
          B('dateList', {
            items: manual.map((e) => ({
              id: id(),
              heading: e.title,
              url: e.url || '#',
              monthAbbr: e.month,
              monthFull: e.monthFull || e.month,
              day: e.day,
              summary: line([e.date, e.time, e.place, ...(e.meta || [])].filter(Boolean).join(' · '), e.text, (e.tags || []).map((t) => t.label).join(' · ')),
            })),
          }),
          ...buttonRow([sec.link, ...(sec.links || [])]),
        ]
      }
      return [
        ...intro,
        B('eventsFeed', {
          heading: sec.title,
          maxEvents: sec.limit || 3,
          viewAllText: sec.link?.label,
          viewAllUrl: sec.link?.url,
          links: (sec.links || []).map((l) => row(l.label, l.url, l.newTab)),
          manualEvents: manual.map((e) => ({ id: id(), title: e.title, dateString: e.date || [e.month, e.day].filter(Boolean).join(' '), timeString: [e.time, e.place].filter(Boolean).join(' · ') || undefined, url: e.url })),
        }),
      ]
    }
    case 'embed':
      return [B('embed', { title: sec.title || 'Embedded content', src: sec.src, height: sec.height || 314, wrap: true })]
    case 'columns': {
      const toc: Section[] = sec.nav?.toc?.links.length ? [{ kind: 'links', title: sec.nav.toc.title, items: sec.nav.toc.links }] : []
      if (nested) {
        const navLinks: Section[] = sec.nav?.links.length ? [{ kind: 'links', title: sec.nav.title, items: sec.nav.links.flatMap((l) => [l, ...(l.children || [])]) }] : []
        return [...(sec.heading ? [B('stylizedHeader', { text: sec.heading })] : []), ...sectionsToUsf(sec.main, true), ...sectionsToUsf([...sec.aside, ...navLinks, ...toc], true)]
      }
      const flatNav = (sec.nav?.links || []).flatMap((l) => [l, ...(l.children || [])])
      // the section landing page (sidenav title link) leads the list when it is not in it already
      const top = sec.nav?.url && sec.nav.url !== '#' && !flatNav.some((l) => l.url === sec.nav!.url) ? [{ label: sec.nav.title || sec.nav.url, url: sec.nav.url }] : []
      return [
        B('sidebarPageLayout', {
          sidebarTitle: sec.nav?.title,
          sidebarLinks: [...top, ...flatNav].map((l: any) => ({ id: id(), label: l.label, url: l.url, isActive: Boolean(l.current) })),
          mainHeading: sec.heading,
          main: sectionsToUsf(sec.main, true),
          sidebar: sectionsToUsf([...sec.aside, ...toc], true),
        }),
      ]
    }
    case 'profile':
      return usfFrom(
        {
          kind: 'feature',
          title: sec.name,
          body: joinRich(
            richFromText(sec.role),
            portableRich(sec.bio, 'usf'),
            linesRich(sec.contact || []),
            richFromText((sec.tags || []).filter((t) => !t.url).map((t) => t.label).join(' · ')),
          ),
          image: sec.image,
          imageSide: 'left',
          links: [...tagLinks(sec.tags), ...(sec.buttons || [])],
        },
        nested,
      )
    case 'contacts': {
      const out: any[] = []
      if (sec.title) out.push(B('stylizedHeader', { text: sec.title, level: 'h2' }))
      if (sec.intro) out.push(B('richText', { content: richFromText(sec.intro) }))
      out.push(B('ctaGrid', { hideHeading: true, variant: 'standard', items: sec.items.map((c) => ({ id: id(), headline: c.title, text: [c.value, c.text].filter(Boolean).join(' — '), url: c.url })) }))
      return out
    }
    case 'select':
      return nested
        ? usfFrom({ kind: 'links', title: sec.title, items: sec.options }, nested)
        : [B('audienceGateway', { title: sec.title, buttonLabel: sec.buttonLabel || 'Go', options: sec.options.map((o) => ({ id: id(), label: o.label, url: o.url })) })]
    case 'divider':
      return [B('divider', { style: 'teal-medium' })]
    default:
      return []
  }
}
