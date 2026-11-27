/**
 * Template 5 (du) adapter: `du-pages.layout` blocks ⇄ canonical sections (src/lib/bridge/types.ts).
 *
 * du is built on the ox foundation, so rich text is converted with the ox profile. The home-page
 * blocks (duHero, duNotices, duFocus, …) are bespoke landing sections: they read into canonical
 * sections best-effort (so a du page shown on another template still carries its content), and the
 * writer maps the common canonical kinds onto du blocks for interior / bridged pages.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { hasContent, joinRich, portableRich, richFromText, sectionsToRich } from './rich'
import type { Card, Link, Section } from './types'
import { a, defined, id, link, links, m, s } from './util'

const rich = (r: unknown) => portableRich(r, 'ox')
const headOf = (b: any) => ({ title: s(b?.head?.title), link: link(b?.head?.link?.label, b?.head?.link?.url, b?.head?.link?.newTab) })
const cardsOf = (items: unknown): Card[] =>
  a(items)
    .filter((it: any) => s(it?.title) || s(it?.heading) || s(it?.name))
    .map((it: any) => ({
      title: s(it.title) || s(it.heading) || s(it.name),
      text: s(it.text) || s(it.sub) || undefined,
      kicker: s(it.meta) || undefined,
      image: m(it.image),
      url: s(it.url) || undefined,
    }))

/* ============================================================================================
 * du blocks → canonical sections
 * ========================================================================================== */
export function duToSections(blocks: unknown): Section[] {
  return a(blocks).flatMap((b) => duBlock(b))
}

function duBlock(b: any): Section[] {
  if (!b || typeof b !== 'object') return []
  const head = headOf(b)
  const withHead = (secs: Section[]): Section[] => [...(head.title ? [{ kind: 'heading', text: head.title } as Section] : []), ...secs]
  switch (b.blockType) {
    case 'duHeading':
      return s(b.text) ? [{ kind: 'heading', text: s(b.text), level: b.level === 'h3' ? 'h3' : 'h2', anchor: s(b.anchor) || undefined }] : []
    case 'duRich':
      return hasContent(b.body) || head.title ? [{ kind: 'prose', title: head.title || undefined, body: rich(b.body) }] : []
    case 'duHero': {
      const slides = a(b.slides).filter((sl: any) => s(sl?.title))
      const first = slides[0]
      const out: Section[] = [
        {
          kind: 'hero',
          style: 'feature',
          title: s(first?.title),
          text: s(first?.summary),
          image: m(first?.image),
          slides: slides.map((sl: any) => ({ image: m(sl.image), heading: s(sl.title) || undefined, text: s(sl.summary) || undefined, link: link(sl.button?.label, sl.button?.url, sl.button?.newTab) })),
        },
      ]
      const tasks = a(b.tasks).filter((t: any) => s(t.title))
      if (tasks.length) out.push({ kind: 'links', items: tasks.map((t: any) => ({ label: s(t.title), url: s(t.url) })) })
      return out
    }
    case 'duFind': {
      const tasks = a(b.sideLinks).filter((t: any) => s(t.title)).map((t: any) => ({ label: s(t.title), url: s(t.url) }))
      const chips = links(b.chips)
      return [{ kind: 'links', title: s(b.heading) || undefined, intro: s(b.kicker) || undefined, items: [...tasks, ...chips] as any }]
    }
    case 'duNotices': {
      const events = a(b.events).filter((e: any) => s(e.title)).map((e: any) => ({ title: s(e.title), url: s(e.url) || undefined, day: s(e.day) || undefined, month: s(e.month) || undefined }))
      const notices = a(b.tabs).flatMap((t: any) => a(t.notices)).filter((n: any) => s(n.title)).map((n: any) => ({ label: s(n.title), url: s(n.url) || undefined }))
      return withHead([
        ...(notices.length ? [{ kind: 'links', title: 'Notices', items: notices } as Section] : []),
        ...(events.length ? [{ kind: 'events', title: s(b.eventsTitle) || 'Latest events', items: events, link: link(b.eventsMore?.label, b.eventsMore?.url) } as Section] : []),
      ])
    }
    case 'duFocus': {
      const items = a(b.tabs).flatMap((t: any) => [t.feature, ...a(t.items)]).filter((it: any) => s(it?.title))
      return withHead([{ kind: 'cards', style: 'teaser', items: cardsOf(items) }])
    }
    case 'duStats':
      return [{ kind: 'stats', title: s(b.kicker) || undefined, items: a(b.items).filter((i: any) => s(i.value)).map((i: any) => ({ value: s(i.value), label: s(i.label) })) }]
    case 'duSpot':
      return withHead([{ kind: 'cards', style: 'teaser', items: a(b.items).filter((i: any) => s(i.heading)).map((i: any) => ({ title: s(i.heading), text: s(i.text) || undefined, image: m(i.image), url: s(i.url) || undefined })) }])
    case 'duCollege':
      return [{ kind: 'links', title: s(b.heading) || 'Find a college', style: 'list', items: a(b.colleges).filter((c: any) => s(c.name)).map((c: any) => ({ label: s(c.name), url: s(c.url) })), more: link(b.browseAll?.label, b.browseAll?.url) }]
    case 'duExplore':
      return withHead([{ kind: 'cards', style: 'teaser', items: cardsOf(b.items) }])
    case 'duCta':
      return [{ kind: 'cta', title: s(b.heading), text: s(b.text) || undefined, button: link(b.button?.label, b.button?.url, b.button?.newTab), dark: true }]
    case 'duAud':
    case 'duSvc':
      return withHead([{ kind: 'cards', style: 'teaser', items: cardsOf(b.items) }])
    case 'duMosaic': {
      const items = [b.feature, ...a(b.tiles)].filter((t: any) => s(t?.title))
      return withHead([{ kind: 'cards', style: 'tiles', items: cardsOf(items) }])
    }
    case 'duPride':
      return withHead([{ kind: 'links', title: s(b.heading) || undefined, items: a(b.tiles).filter((t: any) => s(t.text)).map((t: any) => ({ label: s(t.button?.label) || s(t.text), url: s(t.button?.url) || '#' })) }])
    case 'duSocial':
      return withHead([{ kind: 'links', style: 'grid', items: a(b.cols).flatMap((c: any) => a(c.links)).filter((l: any) => s(l.label)).map((l: any) => ({ label: s(l.label), url: s(l.url) })) }])
    default:
      return []
  }
}

/* ============================================================================================
 * canonical sections → du blocks (interior / bridged pages)
 * ========================================================================================== */
export function sectionsToDu(sections: Section[]): any[] {
  return sections.flatMap((sec) => sectionToDu(sec))
}

const duHeading = (text: string, level: 'h2' | 'h3' = 'h2', anchor?: string) => ({ id: id(), blockType: 'duHeading', text, level, anchor })
const duRich = (body: any, title?: string) => ({ id: id(), blockType: 'duRich', body, head: title ? { title } : undefined })
const linkToCard = (l: Link & { badge?: string }): Card => ({ title: s(l.label), url: s(l.url) || undefined })

function sectionToDu(sec: Section): any[] {
  switch (sec.kind) {
    case 'heading':
      return [duHeading(sec.text, sec.level === 'h3' ? 'h3' : 'h2', sec.anchor)]
    case 'hero':
      return [
        ...(sec.title ? [duHeading(sec.title)] : []),
        ...(sec.text ? [duRich(richFromText(sec.text))] : []),
      ]
    case 'prose':
      return hasContent(sec.body) || sec.title ? [duRich(sec.body || richFromText(''), sec.title)] : []
    case 'feature':
      return [duRich(joinRich(richFromText(sec.title), sec.body), sec.kicker || undefined)]
    case 'quote':
      return [duRich(richFromText(sec.text + (sec.cite ? ` — ${sec.cite}` : '')))]
    case 'notice':
      return [duRich(joinRich(sec.title ? richFromText(sec.title) : undefined, sec.body))]
    case 'cards':
    case 'gallery':
      return [{ id: id(), blockType: 'duExplore', head: { title: (sec as any).title || undefined }, items: a((sec as any).items).map((it: any) => ({ image: m(it.image), meta: s(it.kicker) || undefined, title: s(it.title) || s(it.caption) || '', text: s(it.text) || undefined, url: s(it.url) || undefined })) }]
    case 'news':
    case 'events':
      return [{ id: id(), blockType: 'duExplore', head: { title: sec.title || undefined }, items: cardsOf((sec as any).items).map((c) => ({ image: c.image, meta: c.kicker, title: c.title, text: c.text, url: c.url })) }]
    case 'stats':
      return [{ id: id(), blockType: 'duStats', kicker: sec.title || 'At a glance', items: a(sec.items).map((i: any) => ({ value: s(i.value), label: s(i.label) })) }]
    case 'cta':
      return [{ id: id(), blockType: 'duCta', heading: sec.title, text: sec.text, button: sec.button ? { label: sec.button.label, url: sec.button.url, newTab: sec.button.newTab } : undefined }]
    case 'links':
      return [{ id: id(), blockType: 'duExplore', head: { title: sec.title || undefined }, items: a(sec.items).map((l: any) => linkToCard(l)) }]
    case 'buttons':
      return [duRich(sectionsToRich([sec]))]
    case 'divider':
      return []
    default: {
      const body = sectionsToRich([sec])
      return hasContent(body) ? [duRich(body)] : []
    }
  }
}
