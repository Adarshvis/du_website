/**
 * Template 3 (Buffalo-style) adapter: `ub-pages.layout` blocks ⇄ canonical sections.
 * Field names follow src/blocks/ub/index.ts; output blocks are what src/components/ub/blocks.tsx reads.
 *
 * Nesting: level 0 = page (heroes + ubColumns allowed), level 1 = inside ubColumns (UB_L1: no heroes,
 * no columns).
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { joinRich, list, portableRich, richFromText, sectionsToRich, textNode } from './rich'
import type { Card, EventItem, Link, NavLink, Section } from './types'
import { a, defined, id, link, links, m, s } from './util'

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
  const titled = (secs: Section[]) => (s(b.heading) ? [{ kind: 'heading', text: s(b.heading) } as Section, ...secs] : secs)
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
          slides: slides.length > 1 ? slides.map((sl: any) => ({ image: m(sl.image), heading: s(sl.heading) || undefined, text: s(sl.text) || undefined, link: lnk(sl.link) })) : undefined,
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
      ])
    case 'ubStats':
      return [
        {
          kind: 'stats',
          title: s(b.heading) || undefined,
          items: a(b.items).map((i: any) => ({ value: `${s(i.prefix)}${s(i.value)}${s(i.suffix)}`, label: s(i.label), note: s(i.source) || undefined })),
        },
        ...(lnk(b.cta) ? [{ kind: 'buttons', items: [lnk(b.cta)!], centered: true } as Section] : []),
      ]
    case 'ubIconGrid':
      return [{ kind: 'stats', title: s(b.heading) || undefined, items: a(b.items).map((i: any) => ({ value: s(i.value), label: s(i.label), note: s(i.text) || undefined })) }]
    case 'ubQuotes':
      return titled(a(b.items).filter((q: any) => s(q.quote)).map((q: any) => ({ kind: 'quote', text: s(q.quote), cite: defined([s(q.name), s(q.role)]).join(', ') || undefined, feature: true })))
    case 'ubCtaBand': {
      const btns = links(b.buttons)
      return [
        { kind: 'cta', title: s(b.heading), text: s(b.text) || undefined, button: btns[0], dark: true },
        ...(btns.length > 1 ? [{ kind: 'buttons', items: btns.slice(1), centered: true } as Section] : []),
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
          title: s(b.heading) || undefined,
          items: a(b.files)
            .map((f: any) => ({ label: s(f.label), url: m(f.file)?.url || s(f.url), badge: s(f.size) || undefined }))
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
      return [{ kind: 'events', title: s(b.heading) || undefined, limit: Number(b.limit) || 4, link: lnk(b.more), items: items.length ? items : undefined }]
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
          items: a(b.items).map(
            (c: any): Card => ({
              title: s(c.title),
              text: s(c.text) || undefined,
              image: m(c.image),
              url: s(c.url) || s(a(c.buttons)[0]?.url) || undefined,
              kicker: s(c.kicker) || undefined,
            }),
          ),
        },
      ]
    }
    case 'ubPeople':
      return a(b.groups).map((g: any) => ({
        kind: 'cards',
        style: 'person',
        title: s(g.heading) || undefined,
        items: a(g.people).map((p: any) => ({ title: s(p.name), role: s(p.role) || undefined, text: s(p.text) || undefined, image: m(p.image), url: links(p.links)[0]?.url })),
      }))
    case 'ubAzList': {
      const tabs = a(b.tabs).map((t: any) => ({ label: s(t.label), items: links(t.links) }))
      if (tabs.length === 1) return [{ kind: 'links', items: tabs[0].items }]
      return [{ kind: 'tabs', items: tabs.map((t) => ({ label: t.label, children: [{ kind: 'links', items: t.items } as Section] })) }]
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

function ubFrom(sec: Section, level: 0 | 1): any[] {
  switch (sec.kind) {
    case 'hero': {
      const extra = (sec.buttons || []).slice(1)
      const more = extra.length ? [B('ubButtonRow', { buttons: btnRows(extra) })] : []
      if (level === 1) {
        // no sliders inside columns: a title header, then the picture
        return [B('ubPageHeader', { heading: sec.title || '', lead: sec.text || '' }), ...(m(sec.image) ? [B('ubFigure', { image: m(sec.image) })] : []), ...more]
      }
      if (sec.style === 'page' || (!m(sec.image) && !m(sec.video) && !sec.slides?.length)) {
        return [B('ubPageHeader', { heading: sec.title || '', lead: sec.text || '', image: m(sec.image) }), ...more]
      }
      const slides = sec.slides?.length
        ? sec.slides.map((sl) => ({ id: id(), image: m(sl.image), heading: sl.heading || '', text: sl.text || '', link: lnk(sl.link) || {} }))
        : [{ id: id(), image: m(sec.image), video: m(sec.video), heading: sec.title || '', text: sec.text || '', link: lnk(sec.buttons?.[0]) || {} }]
      if (sec.style === 'split') return [B('ubCaptionHero', { slides }), ...more]
      return [B('ubHeroSlider', { height: 'full', srTitle: sec.srTitle || '', slides }), ...more]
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
          items: sec.items.map((i) => ({ id: id(), image: m(i.image), title: i.label || i.caption || '', url: i.url || '' })),
        }),
      ]
    case 'video':
      return [B('ubVideo', { heading: sec.title || '', embedUrl: sec.embedUrl || '', file: m(sec.file), poster: m(sec.poster), caption: sec.caption || sec.text || '' })]
    case 'quote':
      return [B('ubQuotes', { items: [{ id: id(), quote: sec.text, name: sec.cite || '' }] })]
    case 'notice':
      return [B('ubNotice', { heading: sec.title || '', body: rich(sec.body), tone: sec.tone === 'error' ? 'red' : sec.tone === 'info' || sec.tone === 'success' ? 'blue' : 'gold' })]
    case 'feature':
      return [
        B('ubFeatureStack', {
          rows: [{ id: id(), image: m(sec.image), heading: sec.title, url: sec.titleUrl || '', text: rich(sec.body), links: rows([sec.link, ...(sec.links || [])]) }],
        }),
      ]
    case 'cards': {
      if (sec.style === 'person') {
        return [
          B('ubPeople', {
            groups: [
              {
                id: id(),
                heading: sec.title || '',
                people: sec.items.map((c) => ({ id: id(), image: m(c.image), name: c.title, role: c.role || c.kicker || '', text: c.text || '', links: rows(defined([link(c.linkLabel || 'Profile', c.url)])) })),
              },
            ],
          }),
        ]
      }
      return [
        B('ubCardRow', {
          heading: sec.title || '',
          intro: sec.intro || '',
          columns: cardCols(sec.columns, sec.items.length),
          style: sec.style === 'text' ? 'text' : 'cards',
          items: sec.items.map((c) => ({ id: id(), image: m(c.image), title: c.title, text: c.text || '', url: c.url || '', kicker: c.kicker || '', buttons: [] })),
          more: lnk(sec.link) || {},
        }),
      ]
    }
    case 'stats':
      return [
        ...(sec.intro ? [...bar(sec.title), B('ubRichText', { body: richFromText(sec.intro) })] : []),
        B('ubStats', {
          heading: sec.intro ? '' : sec.title || '',
          bg: 'net',
          items: sec.items.map((i) => ({ id: id(), value: i.value, label: i.label, source: i.note || '' })),
        }),
      ]
    case 'links':
      return [
        B('ubLinkColumns', {
          heading: sec.title || '',
          intro: sec.intro || '',
          columns: sec.items.length > 8 ? '2' : '1',
          links: rows([...sec.items, sec.more]),
        }),
      ]
    case 'buttons':
      return [B('ubButtonRow', { buttons: btnRows(sec.items) })]
    case 'cta':
      return [B('ubCtaBand', { heading: sec.title, text: sec.text || '', buttons: btnRows([sec.button], 'white') })]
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
          items: sec.items.map((t) => {
            const img = t.children.find((c) => c.kind === 'image') as any
            const rest = t.children.filter((c) => c !== img)
            return { id: id(), label: t.label, image: m(img?.image), body: rich(joinRich(t.body, rest.length ? sectionsToRich(rest) : undefined)) }
          }),
        }),
      ]
    case 'table':
      return [
        B('ubTable', {
          caption: sec.caption || '',
          columns: sec.columns.join(' | '),
          rows: sec.rows.map((r) => ({ id: id(), cells: r.map((c) => c.text).join(' | ') })),
        }),
      ]
    case 'news': {
      if (sec.items?.length) {
        return [...bar(sec.title), B('ubNewsCards', { source: 'manual', items: sec.items.slice(0, 6).map((c) => ({ id: id(), image: m(c.image), title: c.title, url: c.url || '' })), more: lnk(sec.link) || {} })]
      }
      const n = sec.limit || 3
      if (n > 6) return [B('ubNewsGrid', { heading: sec.title || '', feature: 3, pageSize: 8, category: sec.category || '' })]
      return [...bar(sec.title), B('ubNewsCards', { source: 'latest', limit: Math.min(n, 6), category: sec.category || '', more: lnk(sec.link) || {} })]
    }
    case 'events': {
      const year = new Date().getUTCFullYear()
      const items = (sec.items || []).map((e) => {
        const mon = MONTHS.findIndex((x) => (e.month || e.date || '').toLowerCase().startsWith(x.toLowerCase()))
        const day = Number(e.day || (e.date || '').match(/\d{1,2}/)?.[0])
        return { id: id(), title: e.title, url: e.url || '', date: mon >= 0 && day ? new Date(Date.UTC(year, mon, day)).toISOString() : null, time: e.time || '', place: e.place || '' }
      })
      return [
        B('ubEvents', { heading: sec.title || '', limit: sec.limit || 4, featureFirst: true, more: lnk(sec.link || sec.links?.[0]) || {}, items }),
      ]
    }
    case 'embed':
      return [B('ubVideo', { heading: sec.title || '', embedUrl: sec.src, height: sec.height || null })]
    case 'columns': {
      const main = sectionsToUb(sec.main, 1)
      const aside = sectionsToUb(sec.aside, 1)
      if (level === 1) return [...bar(sec.heading), ...main, ...aside]
      const nav = sec.nav ? flatNav(sec.nav.links) : []
      if (!nav.length && !aside.length) return [...bar(sec.heading), ...main]
      return [
        B('ubColumns', {
          nav: { title: sec.nav?.title || '', url: sec.nav?.url || '', links: rows(nav.map((l) => ({ label: l.label, url: l.url }))), related: [] },
          main: [...bar(sec.heading), ...main],
          aside,
        }),
      ]
    }
    case 'profile':
      return [
        B('ubPeople', {
          groups: [
            {
              id: id(),
              heading: '',
              people: [{ id: id(), image: m(sec.image), name: sec.name, role: sec.role || '', text: '', links: rows([...(sec.contact || []), ...(sec.buttons || [])]).slice(0, 4) }],
            },
          ],
        }),
        ...(sec.bio ? [B('ubRichText', { body: rich(sec.bio) })] : []),
      ]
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
