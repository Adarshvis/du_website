/**
 * Template 4 (Unique) adapter: `uq-pages.layout` blocks ⇄ canonical sections.
 * Field names follow src/blocks/unique/*.ts; output blocks are what src/components/unique/blocks/*.tsx read.
 *
 * Template 4 is the hub template: Templates 1–3 render its pages and it renders theirs, so the reader
 * carries every content field of every uq block into the sections (Template-4-only blocks such as the
 * hero slider, testimonials, document list, gateway, stats band, CTA band and divider included) and the
 * writer puts every section field into a uq block field.
 *
 * Nesting (mirrors src/blocks/unique/layout.ts): level 0 = page, level 1 = inside uqColumns (no heroes,
 * no columns), level 2 = inside an uqTabs panel (no tabs either).
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { UQ_ICONS } from '../../blocks/unique/shared'
import { LUCIDE_SELECT_OPTIONS } from '../lucideIcons'
import { hasContent, heading, heroExtras, heroFlat, joinRich, linkNode, linesRich, list, paragraph, plainText, portableRich, rich, richFromText, richLinks, sectionsToRich, textNode } from './rich'
import type { Card, EventItem, HeroSlide, Link, NavLink, Section } from './types'
import { a, badgeLines, badgeRows, defined, id, link, links, m, metaLines, s, tags } from './util'

type Head = { title: string; intro: string; link?: Link }
const headOf = (b: any): Head => ({ title: s(b?.head?.title), intro: s(b?.head?.intro), link: link(b?.head?.link?.label, b?.head?.link?.url, b?.head?.link?.newTab) })
const lk = (g: any) => link(g?.label, g?.url, g?.newTab)
const richOf = (r: unknown) => {
  const v = portableRich(r, 'unique')
  return v && hasContent(v) ? v : undefined
}

/**
 * The section-head parts a section kind has no slot for: the title becomes a heading before it, the
 * intro a paragraph, the button a link after it.
 */
const withHead = (head: Head, used: { title?: boolean; intro?: boolean; link?: boolean }, secs: Section[]): Section[] => [
  ...(head.title && !used.title ? [{ kind: 'heading', text: head.title } as Section] : []),
  ...(head.intro && !used.intro ? [{ kind: 'prose', body: richFromText(head.intro) } as Section] : []),
  ...secs,
  ...(head.link && !used.link ? [{ kind: 'buttons', items: [head.link] } as Section] : []),
]

/* ============================================================================================
 * Unique → sections
 * ========================================================================================== */
export function uqToSections(blocks: unknown): Section[] {
  return a(blocks).flatMap((b) => uqBlock(b))
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const monthFull = (abbr: string) => MONTHS.find((x) => x.toLowerCase().startsWith(abbr.toLowerCase().slice(0, 3))) || abbr
const KNOWN_META = new Set(['calendar', 'clock', 'map-pin'])

/** Card meta rows: the single chevron row the writer adds is the card's link label; the rest is small print. */
const cardMeta = (c: any) => {
  const rows = a(c?.meta).filter((r: any) => s(r?.text))
  const chev = rows.filter((r: any) => r.icon === 'chevron-right')
  const linkLabel = chev.length === 1 && s(c?.url) ? s(chev[0].text) : undefined
  const meta = [...badgeLines(c?.badges), ...rows.filter((r: any) => !(linkLabel && r === chev[0])).map((r: any) => s(r.text))]
  return { linkLabel, meta: meta.length ? meta : undefined }
}

function uqBlock(b: any): Section[] {
  if (!b || typeof b !== 'object') return []
  const head = headOf(b)
  switch (b.blockType) {
    /* heroes */
    case 'uqHeroSlider': {
      const slides: HeroSlide[] = a(b.slides)
        .filter((sl: any) => m(sl?.image) || m(sl?.video))
        .map((sl: any) => ({
          image: m(sl.image),
          video: m(sl.video),
          kicker: s(sl.kicker) || undefined,
          heading: s(sl.heading) || undefined,
          text: s(sl.text) || undefined,
          link: lk(sl.cta),
          secondary: lk(sl.secondary),
        }))
      if (!slides.length) return []
      const srTitle = s(b.srTitle) || undefined
      if (slides.length > 1) return [{ kind: 'hero', style: 'feature', srTitle, image: slides[0].image, slides }]
      const [one] = slides
      return [{ kind: 'hero', style: 'feature', srTitle, title: one.heading, text: one.text, kicker: one.kicker, image: one.image, video: one.video, buttons: defined([one.link, one.secondary]) }]
    }
    case 'uqHero': {
      const news = b.source === 'news' && b.newsItem && typeof b.newsItem === 'object' ? b.newsItem : null
      const btn = link(b.button?.label || (news ? 'Read the full story' : ''), b.button?.url || (news?.slug ? `/news/${news.slug}` : ''), b.button?.newTab)
      const mt = s(b.mediaType) || 'image'
      const meta = news ? [] : badgeLines(b.badges)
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
          meta: meta.length ? meta : undefined,
          buttons: defined([btn]),
        },
      ]
      const tiles = a(b.tiles).filter((t: any) => s(t.title))
      if (tiles.length) out.push({ kind: 'cards', style: 'tiles', items: tiles.map((t: any) => ({ title: s(t.title), image: m(t.image), url: s(t.url) || undefined, newTab: Boolean(t.newTab) })) })
      return out
    }
    case 'uqPageHero': {
      const stacked = b.variant === 'stacked'
      const meta = stacked ? [...badgeLines(b.badges), ...metaLines(b.meta)] : []
      const by = stacked && (s(b.byline?.name) || s(b.byline?.role)) ? { name: s(b.byline.name) || undefined, role: s(b.byline.role) || undefined, image: m(b.byline.image) } : undefined
      const t = stacked ? tags(b.tags) : []
      return [
        {
          kind: 'hero',
          style: 'page',
          title: s(b.title),
          text: plainText(b.intro),
          body: richOf(b.intro),
          image: m(b.image),
          caption: m(b.image) ? s(b.caption) || undefined : undefined,
          meta: meta.length ? meta : undefined,
          byline: by,
          tags: t.length ? t : undefined,
        },
      ]
    }
    case 'uqSplitHero':
      return [{ kind: 'hero', style: 'split', title: s(b.title), text: plainText(b.intro), body: richOf(b.intro), image: m(b.image), buttons: links(b.buttons) }]

    /* content */
    case 'uqRichText':
      return hasContent(b.body) || head.title || head.intro ? [{ kind: 'prose', title: head.title || undefined, body: joinRich(richFromText(head.intro), portableRich(b.body, 'unique')), buttons: defined([head.link]) }] : []
    case 'uqHeading':
      return s(b.text) ? [{ kind: 'heading', text: s(b.text), level: b.level === 'h3' || b.level === 'h4' ? 'h3' : 'h2', anchor: s(b.sec?.anchor) || undefined }] : []
    case 'uqGateway':
      return a(b.options).some((o: any) => s(o?.url)) ? [{ kind: 'select', title: s(b.title) || undefined, buttonLabel: s(b.buttonLabel) || undefined, options: links(b.options) }] : []
    case 'uqDivider':
      return [{ kind: 'divider' }]
    case 'uqFigure':
      return m(b.image) ? [{ kind: 'image', image: m(b.image), caption: s(b.caption) || s(b.image?.caption) || undefined, url: s(b.link?.url) || undefined }] : []
    case 'uqQuote':
      return s(b.quote) ? [{ kind: 'quote', text: s(b.quote), cite: s(b.cite), feature: b.variant === 'feature' }] : []
    case 'uqQuotes': {
      const items = a(b.items)
        .filter((q: any) => s(q?.quote))
        .map((q: any) => ({ text: s(q.quote), name: s(q.name) || undefined, role: s(q.role) || undefined, image: m(q.image) }))
      return items.length ? [{ kind: 'quotes', title: head.title || undefined, intro: head.intro || undefined, link: head.link, items }] : withHead(head, {}, [])
    }
    case 'uqStats': {
      const band = b.style === 'band'
      return [
        {
          kind: 'stats',
          title: head.title,
          intro: head.intro,
          link: head.link,
          button: lk(b.cta),
          image: band ? m(b.image) : undefined,
          band,
          items: a(b.items)
            .filter((x: any) => s(x.value))
            .map((x: any) => ({ value: s(x.value), prefix: s(x.prefix) || undefined, suffix: s(x.suffix) || undefined, label: s(x.label), note: s(x.source) || undefined })),
        },
      ]
    }
    case 'uqKeyFacts':
      return [{ kind: 'stats', title: head.title || undefined, intro: head.intro || undefined, link: head.link, items: a(b.items).filter((x: any) => s(x.value)).map((x: any) => ({ value: s(x.value), label: s(x.label), note: s(x.note) || undefined })) }]
    case 'uqNotice':
      return [{ kind: 'notice', title: s(b.title), body: richFromText(b.text), tone: ['warning', 'error', 'success'].includes(b.variant) ? b.variant : 'info' }]
    case 'uqVideo': {
      const side = b.layout === 'withText'
      const sideTitle = side ? s(b.sideTitle) : ''
      const sideBody = side ? richOf(b.sideBody) : undefined
      const sideTags = side ? tags(b.sideTags) : []
      return withHead(head, { title: !sideTitle, intro: !sideBody }, [
        {
          kind: 'video',
          title: sideTitle || head.title || undefined,
          text: plainText(sideBody) || head.intro || undefined,
          body: sideBody,
          poster: m(b.poster),
          embedUrl: b.sourceType === 'file' ? undefined : s(b.embedUrl) || undefined,
          file: b.sourceType === 'file' ? m(b.file) : undefined,
          caption: s(b.caption) || undefined,
          transcript: lk(b.transcript),
          tags: sideTags.length ? sideTags : undefined,
        },
      ])
    }
    case 'uqTable':
      return withHead(head, {}, [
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
    case 'uqFeature': {
      const contact = a(b.contact)
        .filter((c: any) => s(c?.text))
        .map((c: any) => ({ label: s(c.text), url: s(c.url) || undefined }))
      return [
        {
          kind: 'feature',
          title: s(b.title),
          body: portableRich(b.body, 'unique'),
          image: m(b.image),
          imageSide: b.reverse ? 'right' : 'left',
          link: lk(b.cta),
          links: links(b.links),
          contact: contact.length ? contact : undefined,
          dark: b.theme !== 'light',
        },
      ]
    }
    case 'uqCtaBand':
      return [{ kind: 'cta', title: s(b.title), text: s(b.text), button: lk(b.button), secondary: lk(b.secondary), image: m(b.image), video: m(b.video), dark: b.theme !== 'light' }]
    case 'uqSearchBand':
    case 'uqSearchResults':
    case 'uqContactForm':
      // site-search / form widgets have no content to carry over
      return []

    /* lists */
    case 'uqFileList': {
      const items = a(b.files)
        .filter((f: any) => s(f?.label) && (m(f.file) || s(f.url)))
        .map((f: any) => ({ label: s(f.label), url: m(f.file)?.url || s(f.url), newTab: true, badge: s(f.size) || undefined, file: m(f.file) }))
      return items.length ? [{ kind: 'links', style: 'files', title: head.title || undefined, intro: head.intro || undefined, more: head.link, items }] : withHead(head, {}, [])
    }
    case 'uqTiles':
      return [{ kind: 'cards', style: 'tiles', title: head.title, intro: head.intro, link: head.link, items: a(b.items).filter((t: any) => s(t.title)).map((t: any) => ({ title: s(t.title), image: m(t.image), url: s(t.url) || undefined, newTab: Boolean(t.newTab) })) }]
    case 'uqCardGrid': {
      if (b.source === 'news') return [{ kind: 'news', title: head.title, intro: head.intro, link: head.link, limit: Number(b.limit) || 4, category: s(b.category) || undefined }]
      if (b.source === 'events') return [{ kind: 'events', title: head.title, intro: head.intro, link: head.link, limit: Number(b.limit) || 4, category: s(b.category) || undefined }]
      const items: Card[] = a(b.items)
        .filter((c: any) => s(c.title))
        .map((c: any) => {
          const t = tags(c.tags)
          return {
            title: s(c.title),
            text: s(c.text) || undefined,
            kicker: s(c.kicker) || undefined,
            role: s(c.role) || undefined,
            image: m(c.image),
            url: s(c.url) || undefined,
            newTab: Boolean(c.newTab),
            video: c.play ? s(c.url) || undefined : undefined,
            tags: t.length ? t : undefined,
            ...cardMeta(c),
          }
        })
      return [{ kind: 'cards', style: b.variant === 'person' ? 'person' : items.some((c) => c.image) ? 'teaser' : 'text', title: head.title, intro: head.intro, link: head.link, columns: ['2', '3', '4'].includes(b.columns) ? b.columns : undefined, items }]
    }
    case 'uqCarousel':
      if (b.source === 'news') return [{ kind: 'news', title: head.title, intro: head.intro, link: head.link, limit: Number(b.limit) || 8 }]
      return [{ kind: 'cards', title: head.title, intro: head.intro, link: head.link, items: a(b.items).filter((c: any) => s(c.title)).map((c: any) => ({ title: s(c.title), kicker: s(c.kicker) || undefined, image: m(c.image), url: s(c.url) || undefined, newTab: Boolean(c.newTab) })) }]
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
          more: lk(b.more),
        },
      ]
    case 'uqNewsList':
      if (b.source !== 'manual') return [{ kind: 'news', title: head.title, intro: head.intro, link: head.link, limit: Number(b.limit) || 5, category: s(b.category) || undefined }]
      return [
        {
          kind: 'news',
          title: head.title,
          intro: head.intro,
          link: head.link,
          items: a(b.items)
            .filter((c: any) => s(c.title))
            .map((c: any) => {
              const t = tags(c.tags)
              const meta = badgeLines(c.badges)
              return { title: s(c.title), text: s(c.text) || undefined, image: m(c.image), url: s(c.url) || undefined, kicker: t[0]?.label, tags: t.length > 1 ? t.slice(1) : undefined, meta: meta.length ? meta : undefined }
            }),
        },
      ]
    case 'uqEventList': {
      const common = { title: head.title, intro: head.intro, link: head.link, feature: Boolean(b.featureFirst) }
      if (b.source !== 'manual') return [{ kind: 'events', ...common, limit: Number(b.limit) || 6, past: b.source === 'past', category: s(b.category) || undefined }]
      const items: EventItem[] = a(b.items)
        .filter((e: any) => s(e.title))
        .map((e: any) => {
          const meta = a(e.meta)
          const byIcon = (icon: string) => s(meta.find((x: any) => x?.icon === icon)?.text) || undefined
          const other = meta.filter((x: any) => !KNOWN_META.has(x?.icon) && s(x?.text)).map((x: any) => s(x.text))
          const t = tags(e.tags)
          return {
            title: s(e.title),
            url: s(e.url) || undefined,
            newTab: Boolean(e.newTab) || undefined,
            day: s(e.day),
            month: s(e.month),
            monthFull: monthFull(s(e.month)),
            date: byIcon('calendar'),
            time: byIcon('clock'),
            place: byIcon('map-pin'),
            text: s(e.text) || undefined,
            image: m(e.image),
            tags: t.length ? t : undefined,
            meta: other.length ? other : undefined,
          }
        })
      return [{ kind: 'events', ...common, items }]
    }
    case 'uqAzIndex': {
      const groups = a(b.groups)
        .filter((g: any) => s(g?.letter))
        .map((g: any) => ({ title: s(g.letter), items: links(g.links) }))
        .filter((g) => g.items.length)
      const items = groups.length ? groups.flatMap((g) => g.items) : links(b.links)
      return items.length ? [{ kind: 'links', style: 'az', items, groups: groups.length ? groups : undefined }] : []
    }
    case 'uqGallery':
      return withHead(head, { title: true, intro: true }, [
        {
          kind: 'gallery',
          title: head.title,
          intro: head.intro,
          items: a(b.items)
            .filter((it: any) => m(it.image) || m(it.large))
            .map((it: any) => ({ image: m(it.image) || m(it.large), large: m(it.image) ? m(it.large) : undefined, caption: s(it.caption) || undefined, url: s(it.videoUrl) || undefined })),
        },
      ])
    case 'uqContactCards':
      return withHead(head, { title: true, intro: true }, [
        { kind: 'contacts', title: head.title, intro: head.intro, items: a(b.items).filter((c: any) => s(c.title)).map((c: any) => ({ title: s(c.title), value: s(c.value) || undefined, url: s(c.valueUrl) || undefined, text: s(c.text) || undefined, icon: s(c.icon) || undefined })) },
      ])
    case 'uqProfile': {
      const t = tags(b.tags)
      return [
        {
          kind: 'profile',
          name: s(b.name),
          role: s(b.role),
          image: m(b.image),
          bio: portableRich(b.bio, 'unique'),
          tags: t.length ? t : undefined,
          contact: a(b.contact).map((c: any) => ({ label: s(c?.text), url: s(c?.url) || undefined })).filter((c) => c.label),
          buttons: links(b.buttons),
        },
      ]
    }

    /* interactive + layout */
    case 'uqAccordion':
      return withHead(head, { title: !s(b.title) }, [
        {
          kind: 'accordion',
          title: s(b.title) || head.title || undefined,
          intro: portableRich(b.intro, 'unique'),
          items: a(b.items).filter((it: any) => s(it.heading)).map((it: any) => ({ title: s(it.heading), open: Boolean(it.openByDefault), body: portableRich(it.content, 'unique') })),
        },
      ])
    case 'uqTabs':
      return withHead(head, { title: true }, [
        { kind: 'tabs', title: head.title || undefined, items: a(b.items).filter((t: any) => s(t.label)).map((t: any) => ({ label: s(t.label), body: portableRich(t.content, 'unique'), children: uqToSections(t.blocks) })) },
      ])
    case 'uqSidenav': {
      const nav = sidenav(b)
      const own = nav.links.flatMap((l) => [l, ...(l.children || [])])
      const more = nav.url && nav.url !== '#' && !own.some((l) => l.url === nav.url) ? { label: nav.title || nav.url, url: nav.url } : undefined
      return withHead(head, {}, [
        ...(own.length || more ? [{ kind: 'links', title: nav.title, items: own, more } as Section] : []),
        ...(nav.toc ? [{ kind: 'links', title: nav.toc.title, items: nav.toc.links } as Section] : []),
      ])
    }
    case 'uqColumns': {
      const asideBlocks = a(b.aside)
      const navBlock = asideBlocks.find((x: any) => x?.blockType === 'uqSidenav')
      const nav = navBlock ? sidenav(navBlock) : undefined
      const main = uqToSections(b.main)
      const aside = uqToSections(asideBlocks.filter((x: any) => x !== navBlock))
      return withHead(head, {}, [{ kind: 'columns', nav, main, aside, asideSide: b.layout === 'sidebar' ? 'left' : 'right' }])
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
        const t = tags(sec?.tags)
        if (t.length) children.push(paragraph(t.flatMap((x, i) => [...(i ? [textNode(' · ')] : []), x.url ? linkNode({ label: x.label, url: x.url }) : textNode(x.label)])))
        const share = links(sec?.share)
        if (share.length) children.push(list(share.map((l) => [linkNode(l)])))
      }
      const btn = lk(b.button)
      return children.length || btn ? [{ kind: 'prose', title: s(b.title) || undefined, body: children.length ? rich(children) : undefined, buttons: defined([btn]) }] : []
    }
    default:
      return []
  }
}

function sidenav(b: any): { title?: string; url?: string; links: NavLink[]; toc?: { title?: string; links: Link[] } } {
  const toc = b?.showToc ? links(b.tocItems) : []
  return {
    title: s(b?.sectionTitle) || undefined,
    url: s(b?.sectionUrl) || undefined,
    links: a(b?.navItems)
      .filter((n: any) => s(n?.label) && s(n?.url))
      .map((n: any) => ({
        label: s(n.label),
        url: s(n.url),
        current: Boolean(n.isCurrent),
        children: a(n.subItems).filter((x: any) => s(x?.label) && s(x?.url)).map((x: any) => ({ label: s(x.label), url: s(x.url), current: Boolean(x.isCurrent) })),
      })),
    toc: toc.length ? { title: s(b.tocTitle) || undefined, links: toc } : undefined,
  }
}

/* ============================================================================================
 * sections → Unique
 * ========================================================================================== */
let galleries = 0
const ICONS = new Set<string>([...UQ_ICONS, ...LUCIDE_SELECT_OPTIONS.map((o) => o.value)])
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
/** "Label: value" lines are badges (sr-only label + value), anything else a meta row. */
const isBadge = (t: string) => /^[^:]{1,40}:\s+\S/.test(t)
const tagRows = (t?: { label: string; url?: string }[]) => (t?.length ? t.map((x) => ({ id: id(), label: x.label, url: x.url })) : undefined)
const textLinks = (ls: (Link | undefined)[], B: (t: string, d: Record<string, unknown>) => any) => {
  const v = ls.filter((l): l is Link => Boolean(l?.url))
  return v.length ? [B('uqLinkList', { style: 'textLinks', items: v.map((l) => ({ id: id(), ...lnk(l), icon: 'chevron-right' })) })] : []
}

export function sectionsToUq(sections: Section[], level: 0 | 1 | 2 = 0): any[] {
  return sections.flatMap((sec) => uqFrom(sec, level))
}

function uqFrom(sec: Section, level: 0 | 1 | 2): any[] {
  const B = (blockType: string, data: Record<string, unknown>) => ({ id: id(), blockType, ...data })
  switch (sec.kind) {
    case 'hero': {
      if (level > 0) return sectionsToUq(heroFlat(sec), level)
      const slides = sec.slides || []
      const image = sec.image || slides[0]?.image
      const buttons = (sec.buttons || []).filter((l) => l.url)
      const rest = (has: Parameters<typeof heroExtras>[1]) => {
        const r = heroExtras(sec, has)
        return r ? [B('uqRichText', { body: r, size: 'small', width: 'col8' })] : []
      }
      // Template 3 slider (+ Template 1 per-slide links / kicker / second button / slide video)
      const useSlider = sec.style === 'feature' && (Boolean(sec.kicker) || slides.some((sl) => sl.kicker || sl.secondary?.url || sl.video || sl.link?.url))
      if (useSlider) {
        const list: HeroSlide[] = slides.length
          ? slides.map((sl) => ({ ...sl, heading: sl.heading || sec.title, text: sl.text || sec.text, link: sl.link?.url ? sl.link : buttons[0], secondary: sl.secondary?.url ? sl.secondary : sl.link?.url ? undefined : buttons[1] }))
          : [{ image, video: sec.video, kicker: sec.kicker, heading: sec.title, text: sec.text, link: buttons[0], secondary: buttons[1] }]
        const used = new Set(list.flatMap((sl) => [sl.link?.url, sl.secondary?.url]))
        return [
          B('uqHeroSlider', {
            height: 'full',
            interval: 8,
            srTitle: sec.srTitle,
            slides: list.map((sl) => ({ id: id(), image: sl.image, video: sl.video, focus: 'center', kicker: sl.kicker, heading: sl.heading, text: sl.text, cta: lnk(sl.link), secondary: lnk(sl.secondary) })),
          }),
          ...textLinks(buttons.filter((l) => !used.has(l.url)), B),
          ...rest({ kicker: !slides.length }),
        ]
      }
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
          B('uqHero', { source: 'manual', ...media, image, srTitle: sec.srTitle, title: sec.title || slides[0]?.heading, text: sec.text || slides[0]?.text, badges: sec.meta?.length ? badgeRows(sec.meta) : undefined, button: btn }),
          ...textLinks(buttons.slice(1), B),
          ...rest({ meta: true }),
        ]
      }
      if (sec.style === 'split' && image) {
        return [
          B('uqSplitHero', {
            title: sec.title || '',
            intro: sec.body ? portableRich(sec.body, 'unique') : richFromText(sec.text),
            image,
            buttons: buttons.map((l, i) => ({ ...lnk(l), style: i ? 'secondary' : 'primary', icon: 'chevron-right' })),
          }),
          ...rest({ body: true }),
        ]
      }
      const stacked = Boolean(sec.meta?.length || sec.byline || sec.tags?.length)
      return [
        B('uqPageHero', {
          variant: stacked ? 'stacked' : 'default',
          title: sec.title,
          intro: sec.body ? portableRich(sec.body, 'unique') : richFromText(sec.text),
          image,
          mobileImage: sec.mobileImage,
          caption: image ? sec.caption : undefined,
          badges: sec.meta?.length ? badgeRows(sec.meta) : undefined,
          byline: sec.byline ? { name: sec.byline.name, role: sec.byline.role, image: sec.byline.image } : undefined,
          tags: tagRows(sec.tags),
        }),
        ...textLinks(buttons, B),
        ...rest({ body: true, meta: true, byline: true, tags: true, caption: Boolean(image) }),
      ]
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
      // uqFigure has no link: the image's link follows it as a text link
      return [
        B('uqFigure', { image: sec.image, caption: sec.caption, captionStyle: sec.caption ? 'bar' : 'plain', rounded: true }),
        ...textLinks([sec.url ? { label: s(sec.image?.alt) || 'Learn more', url: sec.url } : undefined], B),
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
        return uqFrom({ kind: 'cards', title: sec.title, intro: sec.intro, items }, level)
      }
      return [
        B('uqGallery', {
          head: head(sec.title, sec.intro),
          group: `gallery-${++galleries}`,
          items: sec.items.map((it) => ({ id: id(), image: it.image, large: it.large, caption: it.caption, wide: false, videoUrl: it.url })),
        }),
      ]
    }
    case 'video': {
      const side = Boolean(sec.title || sec.text || sec.body || sec.tags?.length) && level < 2
      const intro = level === 2 ? joinRich(sec.title ? rich([heading(sec.title, 'h3')]) : undefined, sec.body || richFromText(sec.text)) : undefined
      return [
        ...(intro ? [B('uqRichText', { body: intro, size: 'base', width: 'full' })] : []),
        B('uqVideo', {
          poster: sec.poster,
          sourceType: sec.file && !sec.embedUrl ? 'file' : 'embed',
          embedUrl: sec.embedUrl,
          file: sec.file,
          caption: sec.caption,
          transcript: lnk(sec.transcript),
          layout: side ? 'withText' : 'full',
          sideTitle: side ? sec.title : undefined,
          sideBody: side ? (sec.body ? portableRich(sec.body, 'unique') : richFromText(sec.text)) : undefined,
          sideTags: side ? tagRows(sec.tags) : undefined,
        }),
        ...(!side && level === 2 ? textLinks((sec.tags || []).filter((t) => t.url), B) : []),
      ]
    }
    case 'quote':
      return [B('uqQuote', { variant: level === 0 || sec.feature ? 'feature' : 'inline', theme: 'light', quote: sec.text, cite: sec.cite })]
    case 'quotes':
      return [B('uqQuotes', { head: head(sec.title, sec.intro, sec.link), items: sec.items.map((q) => ({ id: id(), image: q.image, quote: q.text, name: q.name, role: q.role })) })]
    case 'notice': {
      // uqNotice holds plain text: links in the source body follow it as text links
      const text = plainText(sec.body) || sec.title || ''
      return [B('uqNotice', { variant: sec.tone || 'info', title: sec.title, text }), ...textLinks(richLinks(sec.body), B)]
    }
    case 'feature': {
      const own = [...(sec.link ? [sec.link] : []), ...(sec.links || [])]
      // uqFeature has no linked heading: keep the heading's URL as one more link
      const titled = sec.titleUrl && !own.some((l) => l.url === sec.titleUrl) ? [{ label: sec.title || 'Learn more', url: sec.titleUrl }] : []
      const extra = [...(sec.links || []), ...titled].filter((l) => l.url)
      const kicker = sec.kicker ? richFromText(sec.kicker) : undefined
      if (level > 0 && !sec.image) {
        return uqFrom({ kind: 'prose', title: sec.title, body: joinRich(kicker, sec.body, linesRich(sec.contact || [])), buttons: [...(sec.link ? [sec.link] : []), ...extra] }, level)
      }
      // Template 1 / DU look: open split (image or pattern panel + text), links as a » chevron list (up to 6).
      const cta = sec.link || (extra.length > 6 ? extra[0] : undefined)
      const chev = extra.filter((l) => l !== cta)
      return [
        B('uqFeature', {
          theme: sec.dark ? 'dark' : 'light',
          reverse: sec.imageSide === 'right',
          image: sec.image,
          title: sec.title,
          body: joinRich(kicker, portableRich(sec.body, 'unique'), linksRich(chev.slice(6))),
          contact: sec.contact?.length ? sec.contact.map((c) => ({ id: id(), icon: metaIcon(c.url), text: c.label, url: c.url })) : undefined,
          links: chev.slice(0, 6).map((l) => ({ id: id(), ...lnk(l) })),
          cta: lnk(cta),
        }),
      ]
    }
    case 'cards': {
      const h = head(sec.title, sec.intro, sec.link)
      const plainTiles = sec.items.every((c) => !c.text && !c.kicker && !c.role && !c.meta?.length && !c.tags?.length && !c.video)
      if (sec.style === 'tiles' && plainTiles) return [B('uqTiles', { head: h, items: sec.items.map((c) => ({ id: id(), image: c.image, title: c.title, url: c.url || '#', newTab: c.newTab })) })]
      return [
        B('uqCardGrid', {
          head: h,
          source: 'manual',
          columns: cols(sec.items.length, sec.columns),
          variant: sec.style === 'person' ? 'person' : 'default',
          mediaFit: sec.mediaFit || 'cover',
          items: sec.items.map((c) => {
            const meta = c.meta || []
            return {
              id: id(),
              image: c.image,
              title: c.title,
              newTab: c.newTab,
              kicker: c.kicker,
              text: c.text,
              role: c.role,
              url: c.url || c.video,
              play: Boolean(c.video),
              badges: meta.some(isBadge) ? badgeRows(meta.filter(isBadge)) : undefined,
              tags: tagRows(c.tags),
              meta: defined([
                c.linkLabel && (c.url || c.video) && { id: id(), icon: 'chevron-right', text: c.linkLabel },
                ...meta.filter((t) => !isBadge(t)).map((t) => ({ id: id(), icon: 'info', text: t })),
              ]),
            }
          }),
        }),
      ]
    }
    case 'stats':
      // Template 3 big-number band (on the page); the description becomes the small source line
      return [
        B('uqStats', {
          head: head(sec.title, sec.intro, sec.link),
          style: (sec.band ?? level === 0) ? 'band' : 'grid',
          image: sec.image,
          items: sec.items.map((x) => ({ id: id(), prefix: x.prefix, value: x.value, suffix: x.suffix, label: x.label, source: x.note })),
          cta: lnk(sec.button),
        }),
      ]
    case 'links': {
      const items = sec.items.filter((l) => l.url)
      if (sec.style === 'files') {
        return [B('uqFileList', { head: head(sec.title, sec.intro, sec.more), files: items.map((l) => ({ id: id(), label: l.label || l.url, file: l.file, url: l.url, size: l.badge })) })]
      }
      const intro = sec.intro ? [B('uqRichText', { body: joinRich(sec.title ? rich([heading(sec.title)]) : undefined, richFromText(sec.intro)), width: level === 0 ? 'col8' : 'full' })] : []
      const label = (l: Link & { badge?: string }) => (l.badge ? `${l.label || l.url} (${l.badge})` : l.label)
      if (sec.style === 'az') {
        return [
          ...(sec.title && !sec.intro ? [B('uqHeading', { text: sec.title, level: 'h2' })] : []),
          ...intro,
          B('uqAzIndex', {
            sticky: true,
            filter: false,
            links: sec.groups?.length ? undefined : items.map((l) => ({ id: id(), ...lnk(l) })),
            groups: sec.groups?.length ? sec.groups.map((g) => ({ id: id(), letter: g.title.slice(0, 3), links: g.items.filter((l) => l.url).map((l) => ({ id: id(), ...lnk(l) })) })) : undefined,
          }),
          ...textLinks([sec.more], B),
        ]
      }
      if (sec.style === 'grid') {
        return [
          ...(sec.intro ? intro : []),
          B('uqLinkGrid', { title: sec.intro ? '' : sec.title || '', links: items.map((l) => ({ id: id(), ...lnk(l), label: label(l) || l.url })) }),
          ...textLinks([sec.more], B),
        ]
      }
      const listStyle = sec.style === 'directory' ? 'directory' : 'rules'
      const useIntroBlock = Boolean(sec.intro && sec.style !== 'directory')
      return [
        ...(useIntroBlock ? intro : []),
        B('uqLinkList', {
          title: useIntroBlock ? undefined : sec.title,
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
            icon: 'chevron-right',
          })),
          more: lnk(sec.more),
        }),
      ]
    }
    case 'buttons':
      return textLinks(sec.items, B)
    case 'cta':
      return [B('uqCtaBand', { theme: sec.dark === false ? 'light' : 'dark', title: sec.title, text: sec.text, button: lnk(sec.button), secondary: lnk(sec.secondary), image: sec.image, video: sec.video })]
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
            content: portableRich(joinRich(it.body, sectionsToRich(it.children || [])), 'unique') || richFromText(it.title),
          })),
        }),
      ]
    case 'tabs':
      if (level === 2) return uqFrom({ kind: 'accordion', title: sec.title, items: sec.items.map((t) => ({ title: t.label, body: t.body, children: t.children })) }, level)
      return [
        B('uqTabs', {
          head: head(sec.title),
          panel: Boolean(sec.panel),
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
      const extra = textLinks(sec.links || [], B)
      if (!sec.items?.length) return [B('uqEventList', { head: h, source: sec.past ? 'past' : 'upcoming', limit: sec.limit || 6, category: sec.category, showImages: true, layout: sec.layout || 'list', featureFirst: Boolean(sec.feature) }), ...extra]
      return [
        B('uqEventList', {
          head: h,
          source: 'manual',
          showImages: true,
          layout: sec.layout || 'list',
          featureFirst: Boolean(sec.feature),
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
              tags: tagRows(e.tags),
              meta: defined([
                e.date && { id: id(), icon: 'calendar', text: e.date },
                e.time && { id: id(), icon: 'clock', text: e.time },
                e.place && { id: id(), icon: 'map-pin', text: e.place },
                ...(e.meta || []).map((t) => ({ id: id(), icon: 'info', text: t })),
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
      const navSections = (): Section[] =>
        sec.nav
          ? [
              ...(sec.nav.links.length ? [{ kind: 'links', title: sec.nav.title, items: sec.nav.links.flatMap((l) => [l, ...(l.children || [])]) } as Section] : []),
              ...(sec.nav.toc?.links.length ? [{ kind: 'links', title: sec.nav.toc.title, items: sec.nav.toc.links } as Section] : []),
            ]
          : []
      if (level > 0) return [...heading0, ...sectionsToUq(sec.main, level), ...sectionsToUq([...sec.aside, ...navSections()], level)]
      const toc = sec.nav?.toc?.links.filter((l) => l.url) || []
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
              ...(toc.length ? { showToc: true, tocTitle: sec.nav.toc?.title || 'On this page', tocItems: toc.map((l) => ({ id: id(), label: l.label || l.url, url: l.url })) } : {}),
            }),
          ]
        : sectionsToUq(navSections(), 1)
      const aside = [...nav, ...sectionsToUq(sec.aside, 1)]
      if (!aside.length) return [...heading0, ...sectionsToUq(sec.main, 0)]
      return [
        B('uqColumns', {
          head: level === 0 && sec.heading ? head(sec.heading) : undefined,
          layout: nav.length || sec.asideSide === 'left' ? 'sidebar' : sec.layout || 'wide',
          mainTag: 'div',
          asideLabel: nav.length ? 'Section navigation' : undefined,
          main: [...(level > 0 ? heading0 : []), ...sectionsToUq(sec.main, 1)],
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
          tags: tagRows(sec.tags),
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
          items: sec.items.map((c) => ({ id: id(), icon: c.icon && ICONS.has(c.icon) ? c.icon : metaIcon(c.url), title: c.title, value: c.value || (c.url && !c.text ? c.url : undefined), valueUrl: c.url, text: c.text })),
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
      return [B('uqDivider', {})]
    default:
      return []
  }
}
