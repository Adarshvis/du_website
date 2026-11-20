/**
 * Template 1 (USF) adapter: `pages.layout` blocks ⇄ canonical sections.
 * Field names follow src/blocks/*.ts; output blocks are what src/components/blocks/render*.tsx read.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { hasContent, heading, isRich, joinRich, portableRich, rich, richFromText } from './rich'
import type { Card, EventItem, Link, NavLink, Section } from './types'
import { a, button, defined, id, link, links, m, s } from './util'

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
      return [{ kind: 'stats', title: s(b.heading), items: a(b.stats).filter((x: any) => s(x.value)).map((x: any) => ({ value: s(x.value), label: s(x.label), note: s(x.description) || undefined })) }]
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

function usfFrom(sec: Section, nested: boolean): any[] {
  const B = (blockType: string, data: Record<string, unknown>) => ({ id: id(), blockType, ...data })
  switch (sec.kind) {
    case 'hero': {
      if (nested) return sec.title ? [B('stylizedHeader', { text: sec.title, level: 'h2' })] : []
      if (sec.style !== 'feature') {
        return [B('interiorHero', { variant: 'sectionHero', title: sec.title || '', tagline: sec.text, image: sec.image, mobileImage: sec.mobileImage, overlay: true, alignment: 'left' })]
      }
      const [b1, b2] = sec.buttons || []
      if (sec.embedUrl) {
        return [B('mediaHero', { mediaKind: 'iframe', embedUrl: youtubeEmbed(sec.embedUrl), image: sec.image, heading: sec.title, hiddenTitle: sec.srTitle, text: sec.text, links: (sec.buttons || []).map((l) => row(l.label, l.url, l.newTab)), overlay: true })]
      }
      const slides = sec.slides?.length ? sec.slides : sec.image && !sec.video ? [{ image: sec.image }] : []
      return [
        B('heroBanner', {
          badge: sec.title,
          subheadline: sec.text,
          mediaType: sec.video ? 'video' : 'carousel',
          heroHeight: 'large',
          video: sec.video,
          poster: sec.image,
          slides: slides.map((sl: any) => ({ id: id(), image: sl.image, heading: sl.heading, text: sl.text, linkLabel: sl.link?.label, linkUrl: sl.link?.url, position: 'center' })),
          slideInterval: 6,
          primaryButtonText: b1?.label,
          primaryButtonUrl: b1?.url,
          secondaryButtonText: b2?.label,
          secondaryButtonUrl: b2?.url,
        }),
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
      out.push(
        B('imageGrid', {
          kind: 'imageGrid',
          columns: sec.items.length % 3 === 0 || sec.items.length > 4 ? '3' : sec.items.length === 4 ? '4' : '2',
          items: sec.items.map((it) => ({ id: id(), image: it.image, caption: it.caption, linkLabel: it.url ? it.label || 'Learn more' : undefined, linkUrl: it.url })),
        }),
      )
      return out
    }
    case 'video': {
      const out: any[] = []
      if (sec.title) out.push(B('stylizedHeader', { text: sec.title, level: 'h3' }))
      if (sec.text) out.push(B('richText', { content: richFromText(sec.text) }))
      if (sec.embedUrl) out.push(B('embed', { title: sec.title || sec.caption || 'Video', src: youtubeEmbed(sec.embedUrl), height: 400, wrap: true }))
      else if (sec.file?.url) out.push(B('mediaHero', { mediaKind: 'video', video: sec.file, image: sec.poster, heading: sec.caption, overlay: false }))
      else if (sec.poster) out.push(B('mediaImage', { image: sec.poster, size: 'large', caption: sec.caption, centered: true }))
      return out
    }
    case 'quote':
      return [B('blockquote', { text: sec.text, attribution: sec.cite })]
    case 'notice':
      return [B('calloutText', { heading: sec.title, body: portableRich(sec.body, 'usf'), green: sec.tone !== 'warning' && sec.tone !== 'error' })]
    case 'feature': {
      const ls = [...(sec.link ? [sec.link] : []), ...(sec.links || [])]
      if (!sec.image) return usfFrom({ kind: 'prose', title: sec.title, body: sec.body, buttons: ls }, nested)
      return [
        B('snippetCallout', {
          heading: sec.title,
          headingUrl: sec.titleUrl,
          headingLevel: 'h2',
          body: portableRich(sec.body, 'usf'),
          links: ls.map((l) => row(l.label, l.url, l.newTab)),
          image: sec.image,
          reverse: sec.imageSide === 'left',
        }),
      ]
    }
    case 'cards': {
      const items = sec.items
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
            cards: items.map((c) => ({ id: id(), name: c.title, role: c.role, bio: c.text, badge: c.kicker, image: c.image, showLink: Boolean(c.url), linkLabel: 'View profile', linkUrl: c.url, isExternal: c.newTab })),
          }),
        ]
      }
      if (items.length && items.every((c) => c.video) && items.some((c) => c.image)) {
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
        out.push(B('ctaGrid', { hideHeading: true, variant: 'standard', items: items.map((c) => ({ id: id(), headline: c.title, text: c.text, url: c.url, newTab: c.newTab })) }))
        if (sec.link?.url) out.push(B('buttonRow', { buttons: [row(sec.link.label, sec.link.url, sec.link.newTab)] }))
        return out
      }
      const out: any[] = [
        B('trendingHighlights', {
          // same band the home page uses for this block (its heading style is white-on-colour)
          backgroundColor: 'usfgreen',
          textColor: 'white',
          heading: sec.title,
          cards: items.map((c) => ({ id: id(), badge: c.kicker, title: c.title, excerpt: c.text, image: c.image, linkUrl: c.url || '#', newTab: c.newTab })),
        }),
      ]
      if (sec.link?.url && !nested) out.push(B('fullContent', { flush: true, blocks: [B('buttonRow', { buttons: [row(sec.link.label, sec.link.url, sec.link.newTab)], centered: true })] }))
      return out
    }
    case 'stats':
      // the stat styles are white-on-colour: use the theme primary band, as the home page does
      return [B('statsCounter', { backgroundColor: 'usfgreen', textColor: 'white', heading: sec.title, stats: sec.items.map((x) => ({ id: id(), value: x.value, label: x.label, description: x.note })) })]
    case 'links':
      return sec.items.length || sec.title
        ? [
            B('infoSection', {
              heading: sec.title || '',
              description: sec.intro,
              items: [...sec.items, ...(sec.more ? [sec.more] : [])].map((l: any) => ({ ...row(l.label, l.url, l.newTab), badge: l.badge })),
            }),
          ]
        : []
    case 'buttons':
      return sec.items.length ? [B('buttonRow', { buttons: sec.items.map((l) => row(l.label, l.url, l.newTab)), centered: sec.centered })] : []
    case 'cta':
      return [B('highlightedContent', { variant: sec.dark ? 'dark' : 'default', heading: sec.title, text: sec.text, buttonLabel: sec.button?.label, buttonUrl: sec.button?.url, newTab: sec.button?.newTab })]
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
      ]
    case 'news':
      return [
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
      const manual = sec.items || []
      if (manual.length && manual.every((e) => e.day && e.month)) {
        return [
          ...(sec.title ? [B('stylizedHeader', { text: sec.title, level: 'h2' })] : []),
          B('dateList', { items: manual.map((e) => ({ id: id(), heading: e.title, url: e.url || '#', monthAbbr: e.month, monthFull: e.monthFull || e.month, day: e.day, summary: e.text })) }),
        ]
      }
      return [
        B('eventsFeed', {
          heading: sec.title,
          maxEvents: sec.limit || 3,
          viewAllText: sec.link?.label,
          viewAllUrl: sec.link?.url,
          links: (sec.links || []).map((l) => row(l.label, l.url, l.newTab)),
          manualEvents: manual.map((e) => ({ id: id(), title: e.title, dateString: e.date || [e.month, e.day].filter(Boolean).join(' '), timeString: e.time, url: e.url })),
        }),
      ]
    }
    case 'embed':
      return [B('embed', { title: sec.title || 'Embedded content', src: sec.src, height: sec.height || 314, wrap: true })]
    case 'columns': {
      if (nested) return [...(sec.heading ? [B('stylizedHeader', { text: sec.heading })] : []), ...sectionsToUsf(sec.main, true), ...sectionsToUsf(sec.aside, true)]
      const flatNav = (sec.nav?.links || []).flatMap((l) => [l, ...(l.children || [])])
      return [
        B('sidebarPageLayout', {
          sidebarTitle: sec.nav?.title,
          sidebarLinks: flatNav.map((l) => ({ id: id(), label: l.label, url: l.url, isActive: Boolean(l.current) })),
          mainHeading: sec.heading,
          main: sectionsToUsf(sec.main, true),
          sidebar: sectionsToUsf(sec.aside, true),
        }),
      ]
    }
    case 'profile':
      return usfFrom(
        {
          kind: 'feature',
          title: sec.name,
          body: joinRich(richFromText(sec.role), portableRich(sec.bio, 'usf'), richFromText((sec.contact || []).map((c) => c.label).join('\n'))),
          image: sec.image,
          imageSide: 'left',
          links: sec.buttons,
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
