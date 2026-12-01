/**
 * Template 3 (Buffalo-style) adapter: `ub-pages.layout` blocks ⇄ canonical sections.
 * Field names follow src/blocks/ub/index.ts; output blocks are what src/components/ub/blocks.tsx reads.
 *
 * Nesting: level 0 = page (heroes + ubColumns allowed), level 1 = inside ubColumns (UB_L1: no heroes,
 * no columns).
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { hasContent, heroExtras, heroFlat, joinRich, linesRich, list, portableRich, richFromText, sectionsToRich, textNode } from './rich'
import type { Card, EventItem, HeroSlide, Link, NavLink, Section } from './types'
import { a, defined, id, link, links, m, s, tagLinks, uniqueLinks, withKicker } from './util'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const lnk = (l: any) => link(l?.label, l?.url, l?.newTab)
const rows = (ls: (Link | undefined)[] | undefined) => (ls || []).filter((l): l is Link => Boolean(l?.url)).map((l) => ({ id: id(), label: l.label || l.url, url: l.url, newTab: Boolean(l.newTab) }))
const B = (blockType: string, fields: Record<string, any>) => ({ id: id(), blockType, ...fields })
const rich = (r: unknown) => portableRich(r, 'ub')

/* ============================================================================================
 * UB → sections
 * ========================================================================================== */
export function ubToSections(blocks: unknown): Section[] {
  return a(blocks).flatMap((b) => ubBlock(b))
}

function ubBlock(b: any): Section[] {
  if (!b || typeof b !== 'object') return []
  switch (b.blockType) {
    case 'ubHeroSlider':
    case 'ubCaptionHero': {
      const slides = a(b.slides).filter((sl: any) => m(sl.image) || m(sl.video))
      const first: any = slides[0] || {}
      return [
        {
          kind: 'hero',
          style: 'feature',
          title: s(first.heading) || undefined,
          text: s(first.text) || undefined,
          image: m(first.image),
          video: m(first.video),
          slides: slides.length > 1 ? slides.map((sl: any) => ({ image: m(sl.image), video: m(sl.video), heading: s(sl.heading) || undefined, text: s(sl.text) || undefined, link: lnk(sl.link) })) : undefined,
          buttons: defined([lnk(first.link)]),
          srTitle: s(b.srTitle) || undefined,
        },
      ]
    }
    case 'ubPageHeader':
      return [{ kind: 'hero', style: 'page', title: s(b.heading) || undefined, text: s(b.lead) || undefined, image: m(b.image) }]
    case 'ubRichText':
      return [{ kind: 'prose', title: s(b.heading) || undefined, body: b.body, buttons: links(b.buttons) }]
    case 'ubIntro': {
      const prompts = a(b.prompts).map((p: any) => s(p.text)).filter(Boolean)
      const body = joinRich(prompts.length ? { root: { children: [list(prompts.map((p) => [textNode(p, 1)]))] } } : undefined, richFromText(b.text))
      return [{ kind: 'prose', title: s(b.heading) || undefined, body, buttons: links(b.buttons) }]
    }
    case 'ubButtonRow':
      return [{ kind: 'buttons', items: links(b.buttons) }]
    case 'ubSectionBar':
      return defined<Section>([
        s(b.heading) ? { kind: 'heading', text: s(b.heading) } : !s(b.text) ? { kind: 'divider' } : undefined,
        s(b.text) ? { kind: 'prose', body: richFromText(b.text) } : undefined,
        lnk(b.link) ? { kind: 'buttons', items: [lnk(b.link)!] } : undefined,
      ])
    case 'ubStats':
      return [
        {
          kind: 'stats',
          title: s(b.heading) || undefined,
          band: true,
          image: b.bg === 'photo' ? m(b.image) : undefined,
          button: lnk(b.cta),
          items: a(b.items).map((i: any) => ({ value: s(i.value), prefix: s(i.prefix) || undefined, suffix: s(i.suffix) || undefined, label: s(i.label), note: s(i.source) || undefined })),
        },
      ]
    case 'ubIconGrid':
      return [{ kind: 'stats', title: s(b.heading) || undefined, button: lnk(b.cta), items: a(b.items).map((i: any) => ({ value: s(i.value), label: s(i.label), note: s(i.text) || undefined })) }]
    case 'ubQuotes': {
      const items = a(b.items)
        .filter((q: any) => s(q.quote))
        .map((q: any) => ({ text: s(q.quote), name: s(q.name) || undefined, role: s(q.role) || undefined, image: m(q.image) }))
      return items.length ? [{ kind: 'quotes', title: s(b.heading) || undefined, items }] : []
    }
    case 'ubCtaBand': {
      const btns = links(b.buttons)
      return [
        { kind: 'cta', title: s(b.heading), text: s(b.text) || undefined, button: btns[0], secondary: btns[1], image: m(b.image), video: m(b.video), dark: true },
        ...(btns.length > 2 ? [{ kind: 'buttons', items: btns.slice(2), centered: true } as Section] : []),
      ]
    }
    case 'ubFeatureStack':
      return a(b.rows).map((r: any, i: number) => ({
        kind: 'feature',
        title: s(r.heading),
        titleUrl: s(r.url) || undefined,
        body: r.text,
        image: m(r.image),
        imageSide: i % 2 ? 'right' : 'left',
        links: links(r.links),
      }))
    case 'ubFigure':
      return m(b.image) ? [{ kind: 'image', image: m(b.image), caption: s(b.caption) || undefined, url: s(b.url) || undefined }] : []
    case 'ubVideo':
      return [{ kind: 'video', title: s(b.heading) || undefined, embedUrl: s(b.embedUrl) || undefined, file: m(b.file), poster: m(b.poster), caption: s(b.caption) || undefined }]
    case 'ubNotice':
      return [{ kind: 'notice', title: s(b.heading) || undefined, body: b.body, tone: b.tone === 'red' ? 'error' : b.tone === 'blue' ? 'info' : 'warning' }]
    case 'ubFileList':
      return [
        {
          kind: 'links',
          style: 'files',
          title: s(b.heading) || undefined,
          items: a(b.files)
            .map((f: any) => ({ label: s(f.label), url: m(f.file)?.url || s(f.url), newTab: true, badge: s(f.size) || undefined, file: m(f.file) }))
            .filter((l: any) => l.url),
        },
      ]
    case 'ubTable': {
      const cols = s(b.columns).split('|').map((c) => c.trim())
      return [{ kind: 'table', caption: s(b.caption) || undefined, columns: cols, rows: a(b.rows).map((r: any) => s(r.cells).split('|').map((c) => ({ text: c.trim() }))) }]
    }
    case 'ubNewsCards':
      return [
        {
          kind: 'news',
          limit: Number(b.limit) || 3,
          category: s(b.category) || undefined,
          link: lnk(b.more),
          items: b.source === 'manual' ? a(b.items).map((c: any) => ({ title: s(c.title), image: m(c.image), url: s(c.url) || undefined })) : undefined,
        },
      ]
    case 'ubNewsGrid':
      return [{ kind: 'news', title: s(b.heading) || undefined, limit: (Number(b.pageSize) || 8) + (Number(b.feature) || 0), category: s(b.category) || undefined }]
    case 'ubEvents': {
      const items: EventItem[] = a(b.items).map((e: any) => {
        const d = e.date ? new Date(e.date) : null
        return {
          title: s(e.title),
          url: s(e.url) || undefined,
          day: d ? String(d.getUTCDate()) : undefined,
          month: d ? MONTHS[d.getUTCMonth()] : undefined,
          time: s(e.time) || undefined,
          place: s(e.place) || undefined,
        }
      })
      return [{ kind: 'events', title: s(b.heading) || undefined, limit: Number(b.limit) || 4, feature: b.featureFirst !== false, link: lnk(b.more), items: items.length ? items : undefined }]
    }
    case 'ubCardRow': {
      const n = Number(b.columns) || 4
      return [
        {
          kind: 'cards',
          title: s(b.heading) || undefined,
          intro: s(b.intro) || undefined,
          link: lnk(b.more),
          style: b.style === 'text' ? 'text' : 'teaser',
          columns: n <= 2 ? '2' : n === 3 ? '3' : '4',
          items: a(b.items).map((c: any): Card => {
            const btns = links(c.buttons)
            const url = s(c.url) || btns[0]?.url || undefined
            // banner-style buttons beyond the card link travel as linked tags
            const more = btns.filter((l) => l.url !== url).map((l) => ({ label: l.label || l.url || '', url: l.url }))
            return {
              title: s(c.title),
              text: s(c.text) || undefined,
              image: m(c.image),
              url,
              kicker: s(c.kicker) || undefined,
              linkLabel: !s(c.url) && btns[0]?.label ? btns[0].label : undefined,
              tags: more.length ? more : undefined,
            }
          }),
        },
      ]
    }
    case 'ubPeople':
      return a(b.groups).map((g: any) => ({
        kind: 'cards',
        style: 'person',
        title: s(g.heading) || undefined,
        items: a(g.people).map((p: any) => {
          const ls = links(p.links)
          return { title: s(p.name), role: s(p.role) || undefined, text: s(p.text) || undefined, image: m(p.image), url: ls[0]?.url, linkLabel: ls[0]?.label, tags: ls.length > 1 ? ls.slice(1).map((l) => ({ label: l.label || l.url || '', url: l.url })) : undefined }
        }),
      }))
    case 'ubAzList': {
      const tabs = a(b.tabs).map((t: any) => ({ label: s(t.label), items: links(t.links) }))
      if (tabs.length === 1) return [{ kind: 'links', style: 'az', items: tabs[0].items }]
      return [{ kind: 'tabs', items: tabs.map((t) => ({ label: t.label, children: [{ kind: 'links', style: 'az', items: t.items } as Section] })) }]
    }
    case 'ubLinkColumns':
      return [{ kind: 'links', title: s(b.heading) || undefined, intro: s(b.intro) || undefined, items: links(b.links) }]
    case 'ubAccordion':
      return [{ kind: 'accordion', title: s(b.heading) || undefined, items: a(b.items).map((i: any) => ({ title: s(i.title), open: Boolean(i.open), body: i.body })) }]
    case 'ubTabs':
      return [
        {
          kind: 'tabs',
          title: s(b.heading) || undefined,
          items: a(b.items).map((t: any) => ({ label: s(t.label), body: t.body, children: m(t.image) ? [{ kind: 'image', image: m(t.image) } as Section] : [] })),
        },
      ]
    case 'ubContactForm':
      return s(b.heading) || s(b.intro) ? [{ kind: 'prose', title: s(b.heading) || undefined, body: richFromText(b.intro) }] : []
    case 'ubColumns': {
      const nav = b.nav || {}
      const navLinks: NavLink[] = links(nav.links).map((l) => ({ label: l.label || l.url || '', url: l.url || '' }))
      const related = links(nav.related)
      return [
        {
          kind: 'columns',
          nav: s(nav.title) || navLinks.length ? { title: s(nav.title) || undefined, url: s(nav.url) || undefined, links: navLinks } : undefined,
          main: ubToSections(b.main),
          aside: [...ubToSections(b.aside), ...(related.length ? [{ kind: 'links', title: 'Related Links', items: related } as Section] : [])],
          asideSide: 'right',
        },
      ]
    }
    default:
      return []
  }
}

/* ============================================================================================
 * sections → UB
 * ========================================================================================== */
export function sectionsToUb(sections: Section[], level: 0 | 1 = 0): any[] {
  return sections.flatMap((sec) => ubFrom(sec, level))
}

const flatNav = (ls: NavLink[] = []): NavLink[] => ls.flatMap((l) => [l, ...flatNav(l.children)])
const btnRows = (ls?: (Link | undefined)[], style = 'blue') => rows(ls).map((r) => ({ ...r, style }))
const bar = (heading?: string) => (heading ? [B('ubSectionBar', { heading, style: 'plain' })] : [])
const cardCols = (n?: string, count = 4) => String(Math.min(6, Math.max(3, Number(n) || (count >= 4 ? 4 : 3))))
const buttonRow = (ls: (Link | undefined)[]) => {
  const v = uniqueLinks(ls)
  return v.length ? [B('ubButtonRow', { buttons: btnRows(v) })] : []
}
/** Extra prose (only when it has content). */
const extraText = (r: unknown, heading = '') => (r && hasContent(r) ? [B('ubRichText', { heading, body: rich(r), width: 'normal' })] : [])
const join = (...parts: (string | undefined)[]) => parts.filter((p) => p && p.trim()).join(' — ')
/** Card small print a Template 3 card has no field for, after its text. */
const cardText = (c: Card, role = true) => [role ? c.role : undefined, c.text, ...(c.meta || []), (c.tags || []).filter((t) => !t.url).map((t) => t.label).join(' · ')].filter(Boolean).join('\n')

function ubFrom(sec: Section, level: 0 | 1): any[] {
  switch (sec.kind) {
    case 'hero': {
      if (level === 1) return sectionsToUb(heroFlat(sec), 1)
      const rest = (has: Parameters<typeof heroExtras>[1], lead?: unknown) => extraText(joinRich(lead as any, heroExtras(sec, has)))
      if (sec.style === 'page' || (!m(sec.image) && !m(sec.video) && !sec.slides?.length)) {
        return [
          B('ubPageHeader', { heading: sec.title || '', lead: sec.text || '', image: m(sec.image) }),
          ...(sec.embedUrl ? [B('ubVideo', { embedUrl: sec.embedUrl, poster: m(sec.image) })] : []),
          ...buttonRow(sec.buttons || []),
          ...rest({}),
        ]
      }
      const list: HeroSlide[] = sec.slides?.length
        ? sec.slides
        : [{ image: m(sec.image), video: m(sec.video), kicker: sec.kicker, heading: sec.title, text: sec.text, link: sec.buttons?.[0], secondary: sec.buttons?.[1] }]
      const one = !sec.slides?.length
      // hero-level title / text that no slide shows (slides with their own heading / text) go into the lead below
      const heroOwn = one ? undefined : linesRich([sec.title && !list.some((sl) => sl.heading === sec.title) ? sec.title : '', sec.text && !list.some((sl) => sl.text === sec.text) ? sec.text : ''])
      const more = [...(one ? (sec.buttons || []).slice(2) : sec.buttons || []), ...list.map((sl) => sl.secondary)]
      // a carousel whose slides carry text → the caption-box carousel (it shows the text); otherwise the full-screen slider
      const caption = sec.style === 'split' || (!one && list.some((sl) => sl.text || sl.kicker) && !list.some((sl) => m(sl.video)))
      if (caption) {
        return [
          B('ubCaptionHero', { slides: list.map((sl) => ({ id: id(), image: m(sl.image), heading: sl.heading || '', text: withKicker(sl.kicker, sl.text) || '', link: lnk(sl.link) || {} })) }),
          ...buttonRow(sec.style === 'split' && one ? (sec.buttons || []).slice(1) : more),
          ...rest({ kicker: one }, heroOwn),
        ]
      }
      // the slider shows image / video, heading and link only: kicker and text follow it
      const lead = one ? richFromText(withKicker(list[0].kicker, list[0].text)) : linesRich(list.filter((sl) => sl.text || sl.kicker).map((sl) => join(sl.heading, sl.kicker, sl.text)))
      return [
        B('ubHeroSlider', { height: 'full', srTitle: sec.srTitle || '', slides: list.map((sl) => ({ id: id(), image: m(sl.image), video: m(sl.video), heading: sl.heading || '', text: sl.text || '', link: lnk(sl.link) || {} })) }),
        ...buttonRow(more),
        ...rest({ kicker: true }, joinRich(heroOwn, lead)),
      ]
    }
    case 'heading':
      return bar(sec.text)
    case 'prose':
      return [B('ubRichText', { heading: sec.title || '', body: rich(sec.body), width: 'normal', buttons: btnRows(sec.buttons) })]
    case 'image':
      return [B('ubFigure', { image: m(sec.image), caption: sec.caption || '', url: sec.url || '' })]
    case 'gallery':
      return [
        B('ubCardRow', {
          heading: sec.title || '',
          intro: sec.intro || '',
          columns: '3',
          style: 'cards',
          items: sec.items.map((i) => ({ id: id(), image: m(i.large || i.image), title: i.label || i.caption || '', text: i.label && i.caption ? i.caption : '', url: i.url || '' })),
        }),
      ]
    case 'video': {
      // ubVideo has a heading and a caption only: side text, transcript and tags follow it
      const text = sec.body && hasContent(sec.body) ? sec.body : richFromText(sec.text)
      const captionTakesText = !sec.caption && !sec.body && Boolean(sec.text)
      return [
        B('ubVideo', { heading: sec.title || '', embedUrl: sec.embedUrl || '', file: m(sec.file), poster: m(sec.poster), caption: sec.caption || (captionTakesText ? sec.text : '') }),
        ...extraText(joinRich(captionTakesText ? undefined : text, richFromText((sec.tags || []).filter((t) => !t.url).map((t) => t.label).join(' · ')))),
        ...buttonRow([sec.transcript, ...tagLinks(sec.tags)]),
      ]
    }
    case 'quote':
      return [B('ubQuotes', { items: [{ id: id(), quote: sec.text, name: sec.cite || '' }] })]
    case 'quotes':
      return [
        ...(sec.intro ? [B('ubRichText', { heading: sec.title || '', body: richFromText(sec.intro), width: 'normal' })] : []),
        B('ubQuotes', { heading: sec.intro ? '' : sec.title || '', items: sec.items.map((q) => ({ id: id(), image: m(q.image), quote: q.text, name: q.name || '', role: q.role || '' })) }),
        ...buttonRow([sec.link]),
      ]
    case 'notice':
      return [B('ubNotice', { heading: sec.title || '', body: rich(sec.body), tone: sec.tone === 'error' ? 'red' : sec.tone === 'info' || sec.tone === 'success' ? 'blue' : 'gold' })]
    case 'feature':
      return [
        B('ubFeatureStack', {
          rows: [
            {
              id: id(),
              image: m(sec.image),
              heading: sec.title,
              url: sec.titleUrl || '',
              text: rich(joinRich(sec.kicker ? richFromText(sec.kicker) : undefined, sec.body, linesRich(sec.contact || []))),
              links: rows([sec.link, ...(sec.links || [])]),
            },
          ],
        }),
      ]
    case 'cards': {
      if (sec.style === 'person') {
        return [
          ...(sec.intro ? [B('ubRichText', { heading: sec.title || '', body: richFromText(sec.intro), width: 'normal' })] : []),
          B('ubPeople', {
            groups: [
              {
                id: id(),
                heading: sec.intro ? '' : sec.title || '',
                people: sec.items.map((c) => ({
                  id: id(),
                  image: m(c.image),
                  name: c.title,
                  role: [c.role, c.kicker].filter(Boolean).join(' · '),
                  text: cardText(c, false),
                  links: rows(defined([link(c.linkLabel || 'Profile', c.url || c.video), ...tagLinks(c.tags)])).slice(0, 4),
                })),
              },
            ],
          }),
          ...buttonRow([sec.link]),
        ]
      }
      return [
        B('ubCardRow', {
          heading: sec.title || '',
          intro: sec.intro || '',
          columns: cardCols(sec.columns, sec.items.length),
          style: sec.style === 'text' ? 'text' : 'cards',
          mediaFit: sec.mediaFit || 'cover',
          items: sec.items.map((c) => ({ id: id(), image: m(c.image), title: c.title, text: cardText(c), url: c.url || c.video || '', kicker: c.kicker || '', buttons: btnRows(tagLinks(c.tags)) })),
          more: lnk(sec.link) || {},
        }),
      ]
    }
    case 'stats': {
      const cta = sec.button || sec.link
      return [
        ...(sec.intro ? [...bar(sec.title), B('ubRichText', { body: richFromText(sec.intro) })] : []),
        B('ubStats', {
          heading: sec.intro ? '' : sec.title || '',
          bg: m(sec.image) ? 'photo' : 'net',
          image: m(sec.image),
          items: sec.items.map((i) => ({ id: id(), prefix: i.prefix || '', value: i.value, suffix: i.suffix || '', label: i.label, source: i.note || '' })),
          cta: lnk(cta) || {},
        }),
        ...buttonRow([sec.button && sec.link ? sec.link : undefined]),
      ]
    }
    case 'links': {
      const intro = sec.intro ? [B('ubRichText', { heading: sec.title || '', body: richFromText(sec.intro), width: 'normal' })] : []
      if (sec.style === 'files') {
        return [
          ...intro,
          B('ubFileList', { heading: sec.intro ? '' : sec.title || '', files: sec.items.filter((l) => l.url).map((l) => ({ id: id(), label: l.label || l.url, file: m(l.file), url: m(l.file) ? '' : l.url, size: l.badge || '' })) }),
          ...buttonRow([sec.more]),
        ]
      }
      if (sec.style === 'az') {
        return [
          ...(sec.intro ? intro : bar(sec.title)),
          B('ubAzList', { tabs: [{ id: id(), label: sec.title || 'A–Z', links: rows(sec.items) }] }),
          ...buttonRow([sec.more]),
        ]
      }
      return [
        B('ubLinkColumns', {
          heading: sec.title || '',
          intro: sec.intro || '',
          style: sec.style === 'directory' ? 'cards' : 'rules',
          columns: sec.columns || (sec.style === 'directory' ? '3' : sec.items.length > 8 ? '2' : '1'),
          panel: Boolean(sec.panel),
          searchable: Boolean(sec.searchable),
          searchPlaceholder: sec.searchPlaceholder,
          initialCount: sec.initialCount ?? 0,
          viewMoreMode: sec.viewMoreMode || (sec.initialCount ? 'expand' : 'link'),
          viewMoreLabel: sec.viewMoreLabel,
          more: lnk(sec.more) || {},
          links: sec.items
            .filter((l) => l.url)
            .map((l) => ({
              id: id(),
              label: l.label || l.url,
              url: l.url,
              newTab: Boolean(l.newTab),
              date: l.date || '',
              tag: l.tag || l.badge || '',
              isNew: Boolean(l.isNew),
            })),
        }),
      ]
    }
    case 'buttons':
      return [B('ubButtonRow', { buttons: btnRows(sec.items) })]
    case 'cta':
      return [B('ubCtaBand', { heading: sec.title, text: sec.text || '', image: m(sec.image), video: m(sec.video), buttons: btnRows([sec.button, sec.secondary], 'white') })]
    case 'accordion':
      return [
        ...(sec.intro ? [B('ubRichText', { heading: sec.title || '', body: rich(sec.intro) })] : []),
        B('ubAccordion', {
          heading: sec.intro ? '' : sec.title || '',
          items: sec.items.map((i) => ({ id: id(), title: i.title, open: Boolean(i.open), body: rich(joinRich(i.body, i.children?.length ? sectionsToRich(i.children) : undefined)) })),
        }),
      ]
    case 'tabs':
      return [
        B('ubTabs', {
          heading: sec.title || '',
          style: 'strip',
          panel: Boolean(sec.panel),
          items: sec.items.map((t) => {
            const singleImg = t.children.length === 1 && t.children[0].kind === 'image' ? (t.children[0] as any) : null
            const blocks = singleImg ? [] : sectionsToUb(t.children, 1)
            const imgText = singleImg
              ? linesRich([singleImg.url ? undefined : singleImg.caption, singleImg.url ? { label: singleImg.caption || singleImg.url, url: singleImg.url } : undefined])
              : undefined
            return {
              id: id(),
              label: t.label,
              image: m(singleImg?.image),
              body: rich(joinRich(t.body, imgText)),
              blocks,
            }
          }),
        }),
      ]
    case 'table': {
      // ubTable cells are plain text: linked cells follow the table as a link list
      const cellLinks = sec.rows.flat().filter((c) => c.url).map((c) => ({ label: c.text || c.url, url: c.url }))
      return [
        B('ubTable', {
          caption: sec.caption || '',
          columns: sec.columns.join(' | '),
          rows: sec.rows.map((r) => ({ id: id(), cells: r.map((c) => c.text).join(' | ') })),
        }),
        ...(cellLinks.length ? [B('ubLinkColumns', { heading: '', columns: cellLinks.length > 8 ? '2' : '1', links: rows(cellLinks) })] : []),
      ]
    }
    case 'news': {
      if (sec.items?.length) {
        if (sec.items.length > 6 || sec.items.some((c) => c.text || c.kicker || c.meta?.length || c.tags?.length) || sec.intro) {
          return ubFrom({ kind: 'cards', title: sec.title, intro: sec.intro, link: sec.link, items: sec.items }, level)
        }
        return [...bar(sec.title), B('ubNewsCards', { source: 'manual', items: sec.items.slice(0, 6).map((c) => ({ id: id(), image: m(c.image), title: c.title, url: c.url || '' })), more: lnk(sec.link) || {} })]
      }
      const n = sec.limit || 3
      const intro = sec.intro ? [B('ubRichText', { body: richFromText(sec.intro) })] : []
      if (n > 6) return [...intro, B('ubNewsGrid', { heading: sec.title || '', feature: 3, pageSize: 8, category: sec.category || '' }), ...buttonRow([sec.link])]
      return [...bar(sec.title), ...intro, B('ubNewsCards', { source: 'latest', limit: Math.min(n, 6), category: sec.category || '', more: lnk(sec.link) || {} })]
    }
    case 'events': {
      const items = sec.items || []
      const when = (e: EventItem) => [e.date || [e.day, e.month].filter(Boolean).join(' '), e.time, e.place].filter(Boolean).join(' · ')
      if (items.some((e) => e.text || m(e.image) || e.tags?.length || e.meta?.length)) {
        // ubEvents shows title, date, time and place only: events with a summary / picture become cards
        return ubFrom(
          {
            kind: 'cards',
            title: sec.title,
            intro: sec.intro,
            link: sec.link,
            style: items.some((e) => m(e.image)) ? 'teaser' : 'text',
            items: items.map((e) => ({ title: e.title, kicker: when(e) || undefined, text: e.text, image: e.image, url: e.url, newTab: e.newTab, meta: e.meta, tags: e.tags })),
          },
          level,
        ).concat(buttonRow(sec.links || []))
      }
      const year = new Date().getUTCFullYear()
      const rowsOut = items.map((e) => {
        const mon = MONTHS.findIndex((x) => (e.month || e.date || '').toLowerCase().startsWith(x.toLowerCase()))
        const day = Number(e.day || (e.date || '').match(/\d{1,2}/)?.[0])
        return { id: id(), title: e.title, url: e.url || '', date: mon >= 0 && day ? new Date(Date.UTC(year, mon, day)).toISOString() : null, time: e.time || '', place: e.place || '' }
      })
      const more = sec.link || sec.links?.[0]
      return [
        ...(sec.intro ? [...bar(sec.title), B('ubRichText', { body: richFromText(sec.intro) })] : []),
        B('ubEvents', { heading: sec.intro ? '' : sec.title || '', layout: sec.layout === 'compact' ? 'compact' : 'auto', limit: sec.limit || 4, featureFirst: sec.feature ?? true, more: lnk(more) || {}, items: rowsOut }),
        ...buttonRow((sec.links || []).filter((l) => l !== more)),
      ]
    }
    case 'embed':
      return [B('ubVideo', { heading: sec.title || '', embedUrl: sec.src, height: sec.height || null })]
    case 'columns': {
      const toc: Section[] = sec.nav?.toc?.links.length ? [{ kind: 'links', title: sec.nav.toc.title || 'On this page', items: sec.nav.toc.links }] : []
      const main = sectionsToUb(sec.main, 1)
      const aside = sectionsToUb([...sec.aside, ...toc], 1)
      const nav = sec.nav ? flatNav(sec.nav.links) : []
      if (level === 1) return [...bar(sec.heading), ...main, ...aside, ...(nav.length ? sectionsToUb([{ kind: 'links', title: sec.nav?.title, items: nav }], 1) : [])]
      if (!nav.length && !aside.length) return [...bar(sec.heading), ...main]
      return [
        B('ubColumns', {
          layout: sec.layout === 'split' ? 'split' : 'sidebar',
          nav: { title: sec.nav?.title || '', url: sec.nav?.url || '', links: rows(nav.map((l) => ({ label: l.label, url: l.url }))), related: [] },
          main: [...bar(sec.heading), ...main],
          aside,
        }),
      ]
    }
    case 'profile': {
      const ls = rows([...(sec.contact || []), ...tagLinks(sec.tags), ...(sec.buttons || [])])
      const plainContact = (sec.contact || []).filter((c) => !c.url)
      const bio = joinRich(
        portableRich(sec.bio, 'ub'),
        linesRich([...plainContact, ...ls.slice(4)]),
        richFromText((sec.tags || []).filter((t) => !t.url).map((t) => t.label).join(' · ')),
      )
      return [
        B('ubPeople', {
          groups: [
            {
              id: id(),
              heading: '',
              people: [{ id: id(), image: m(sec.image), name: sec.name, role: sec.role || '', text: '', links: ls.slice(0, 4) }],
            },
          ],
        }),
        ...(bio && hasContent(bio) ? [B('ubRichText', { body: rich(bio) })] : []),
      ]
    }
    case 'contacts':
      return [
        B('ubCardRow', {
          heading: sec.title || '',
          intro: sec.intro || '',
          columns: cardCols(undefined, sec.items.length),
          style: 'text',
          items: sec.items.map((c) => ({ id: id(), title: c.title, text: defined([c.value, c.text]).join('\n'), url: c.url || '', buttons: [] })),
        }),
      ]
    case 'select':
      return [B('ubLinkColumns', { heading: sec.title || '', columns: '2', links: rows(sec.options) })]
    case 'divider':
      return [B('ubSectionBar', { heading: '', style: 'plain' })]
    default:
      return []
  }
}
