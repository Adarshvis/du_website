/**
 * Lexical (Payload rich text) helpers for the content bridge.
 *
 * Both templates store rich text as Lexical JSON, so prose moves between them unchanged. These
 * helpers cover the gaps: plain-text ⇄ rich text for fields that are a textarea in one template and
 * rich text in the other, and turning a list of sections into one rich-text body (an OX accordion
 * item can hold only rich text, a USF accordion panel holds blocks).
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Card, Link, Rich, Section } from './types'

const base = { format: '', indent: 0, version: 1, direction: 'ltr' as const }

export const textNode = (text: string, format = 0) => ({ type: 'text', text, format, style: '', mode: 'normal', detail: 0, version: 1 })

const inline = (text: string) => {
  // keep single line breaks inside a paragraph
  const out: any[] = []
  text.split('\n').forEach((line, i) => {
    if (i > 0) out.push({ type: 'linebreak', version: 1 })
    if (line) out.push(textNode(line))
  })
  return out
}

export const paragraph = (children: any[]) => ({ ...base, type: 'paragraph', textFormat: 0, textStyle: '', children })
export const heading = (text: string, tag: 'h2' | 'h3' | 'h4' = 'h2') => ({ ...base, type: 'heading', tag, children: [textNode(text)] })
export const quote = (text: string) => ({ ...base, type: 'quote', children: inline(text) })
export const linkNode = (l: Link) => ({
  ...base,
  type: 'link',
  version: 3,
  fields: { linkType: 'custom', url: l.url || '#', newTab: Boolean(l.newTab) },
  children: [textNode(l.label || l.url || '')],
})
export const list = (items: any[][], ordered = false) => ({
  ...base,
  type: 'list',
  listType: ordered ? 'number' : 'bullet',
  tag: ordered ? 'ol' : 'ul',
  start: 1,
  children: items.map((children, i) => ({ ...base, type: 'listitem', value: i + 1, checked: undefined, children })),
})
export const uploadNode = (doc: any, caption?: string) => ({
  type: 'upload',
  version: 3,
  format: '',
  relationTo: doc?.collection || 'media',
  value: doc,
  fields: caption ? { caption } : {},
})

export const rich = (children: any[]): Rich => ({ root: { ...base, type: 'root', children } })

export const isRich = (v: unknown): v is Rich => Boolean(v && typeof v === 'object' && (v as any).root)

/** Plain text (blank line = new paragraph) → Lexical. Empty → undefined. */
export function richFromText(text: unknown): Rich | undefined {
  if (typeof text !== 'string' || !text.trim()) return undefined
  return rich(
    text
      .trim()
      .split(/\n\s*\n/)
      .map((p) => paragraph(inline(p.trim()))),
  )
}

/** Visible text of a Lexical state, paragraphs separated by blank lines. */
export function plainText(data: unknown): string {
  const node = data as any
  if (!node) return ''
  if (typeof node === 'string') return node
  const walk = (n: any): string => {
    if (!n) return ''
    if (typeof n.text === 'string') return n.text
    if (n.type === 'linebreak') return '\n'
    if (n.type === 'block' && typeof n.fields?.text === 'string') return n.fields.text
    return (Array.isArray(n.children) ? n.children : []).map(walk).join('')
  }
  const blocks = Array.isArray(node.root?.children) ? node.root.children : Array.isArray(node.children) ? node.children : [node]
  return blocks
    .map(walk)
    .map((s: string) => s.trim())
    .filter(Boolean)
    .join('\n\n')
}

/** Rich text that has at least some visible content. */
export const hasContent = (data: unknown) => plainText(data).trim().length > 0 || JSON.stringify((data as any)?.root?.children || []).includes('"upload"')

const BLOCK_NODE_IN_PARA = new Set([
  'horizontalrule',
  'upload',
  'heading',
  'list',
  'quote',
  'blockquote',
  'block',
  'table',
])

/**
 * Node-level clean-up when rich text crosses templates:
 *  - OX-only Lexical blocks (oxLead / oxBreakout) become plain paragraphs for Template 1;
 *  - unknown custom blocks are dropped instead of rendering as "unknown node";
 *  - block-level nodes (such as horizontalrule) nested inside a paragraph are hoisted out as siblings.
 */
export function portableRich(data: unknown, to: 'usf' | 'ox' | 'ub' | 'unique' | 'du'): Rich | undefined {
  if (!isRich(data)) return undefined
  // Template 4 (unique) uses the Template 2 rich-text model with its own block / media names.
  if (to === 'unique') return uniqueRich(portableRich(data, 'ox'))
  const fix = (nodes: any[]): any[] =>
    nodes.flatMap((n) => {
      if (!n || typeof n !== 'object') return []
      if (n.type === 'paragraph' && Array.isArray(n.children) && n.children.some((c: any) => c && typeof c === 'object' && BLOCK_NODE_IN_PARA.has(c.type))) {
        const out: any[] = []
        let run: any[] = []
        const flush = () => {
          if (!run.length) return
          const fixedRun = fix(run)
          run = []
          if (fixedRun.length) out.push({ ...n, children: fixedRun })
        }
        for (const child of n.children) {
          if (child && typeof child === 'object' && BLOCK_NODE_IN_PARA.has(child.type)) {
            flush()
            out.push(...fix([child]))
          } else {
            run.push(child)
          }
        }
        flush()
        return out
      }
      if (n.type === 'block') {
        const bt = n.fields?.blockType
        if (to === 'ox' && (bt === 'oxLead' || bt === 'oxBreakout')) return [n]
        return typeof n.fields?.text === 'string' && n.fields.text.trim() ? [paragraph(inline(n.fields.text.trim()))] : []
      }
      if ((to === 'ox' || to === 'du') && n.type === 'heading') {
        // Clamp heading levels to h2, h3, h4 (only h2-h4 are enabled in ox / du prose)
        const tag = n.tag === 'h1' ? 'h2' : (n.tag === 'h5' || n.tag === 'h6') ? 'h4' : (n.tag || 'h2')
        return [{
          ...n,
          tag,
          children: Array.isArray(n.children) ? fix(n.children) : [],
        }]
      }
      if ((to === 'ox' || to === 'du') && n.type === 'upload') {
        return [{
          ...n,
          relationTo: to === 'du' ? 'du-media' : 'ox-media',
          children: Array.isArray(n.children) ? fix(n.children) : [],
        }]
      }
      if (to === 'usf' && n.type === 'upload') {
        return [{
          ...n,
          relationTo: 'media',
          children: Array.isArray(n.children) ? fix(n.children) : [],
        }]
      }
      return Array.isArray(n.children) ? [{ ...n, children: fix(n.children) }] : [n]
    })
  return { ...data, root: { ...(data as any).root, children: fix((data as any).root.children || []) } }
}

/** Template 2 rich text → Template 4 names (inline blocks `ox*` → `uq*`, uploads → `uq-media`). */
function uniqueRich(data: Rich | undefined): Rich | undefined {
  if (!isRich(data)) return data
  const fix = (nodes: any[]): any[] =>
    nodes.map((n) => {
      if (!n || typeof n !== 'object') return n
      let out = n
      if (n.type === 'block' && typeof n.fields?.blockType === 'string' && /^ox[A-Z]/.test(n.fields.blockType)) {
        out = { ...n, fields: { ...n.fields, blockType: `uq${n.fields.blockType.slice(2)}` } }
      }
      if (n.type === 'upload') out = { ...out, relationTo: 'uq-media' }
      return Array.isArray(out.children) ? { ...out, children: fix(out.children) } : out
    })
  return { ...data, root: { ...(data as any).root, children: fix((data as any).root.children || []) } }
}

/** Every link inside a Lexical state (label = the link's visible text). */
export function richLinks(data: unknown): Link[] {
  const out: Link[] = []
  const walk = (n: any) => {
    if (!n || typeof n !== 'object') return
    if ((n.type === 'link' || n.type === 'autolink') && (n.fields?.url || n.url)) {
      out.push({ label: plainText({ children: n.children || [] }) || n.fields?.url || n.url, url: n.fields?.url || n.url, newTab: Boolean(n.fields?.newTab) })
    }
    for (const c of Array.isArray(n.children) ? n.children : []) walk(c)
  }
  walk((data as any)?.root)
  return out
}

/** Text lines → one paragraph each (links when a URL is given). Empty → undefined. */
export function linesRich(lines: (string | Link | undefined)[]): Rich | undefined {
  const ps = lines
    .map((l) => (typeof l === 'string' ? (l.trim() ? paragraph(inline(l.trim())) : null) : l?.label || l?.url ? paragraph([l.url ? linkNode(l) : textNode(l.label || '')]) : null))
    .filter(Boolean)
  return ps.length ? rich(ps) : undefined
}

type Hero = Extract<Section, { kind: 'hero' }>

/**
 * The parts of a hero a target hero block has no slot for (`has` lists the slots it does have),
 * as a small rich-text body to place right under the hero: kicker, badge / meta line, caption,
 * byline (+ photo), tags, and the links of a rich intro when the target only takes plain text.
 */
export function heroExtras(h: Hero, has: { kicker?: boolean; meta?: boolean; caption?: boolean; byline?: boolean; tags?: boolean; body?: boolean } = {}): Rich | undefined {
  const lines: (string | Link)[] = []
  if (!has.kicker && h.kicker) lines.push(h.kicker)
  if (!has.meta && h.meta?.length) lines.push(h.meta.join(' · '))
  if (!has.caption && h.caption) lines.push(h.caption)
  const by = [h.byline?.name, h.byline?.role].filter(Boolean).join(', ')
  if (!has.byline && by) lines.push(by)
  if (!has.tags && h.tags?.length) {
    const plain = h.tags.filter((t) => !t.url).map((t) => t.label)
    if (plain.length) lines.push(plain.join(' · '))
    lines.push(...h.tags.filter((t) => t.url).map((t) => ({ label: t.label, url: t.url })))
  }
  if (!has.body && h.body) {
    const own = new Set((h.buttons || []).map((l) => l.url))
    lines.push(...richLinks(h.body).filter((l) => !own.has(l.url)))
  }
  const photo = !has.byline && h.byline?.image?.url ? rich([uploadNode(h.byline.image, by || undefined)]) : undefined
  return joinRich(linesRich(lines), photo)
}

/** A hero where heroes are not allowed (inside columns / tabs / panels): heading, intro, image, buttons. */
export function heroFlat(h: Hero): Section[] {
  const slides = h.slides || []
  const first = slides[0]
  const title = h.title || first?.heading
  const intro = joinRich(h.body || richFromText(h.text || first?.text), heroExtras({ ...h, kicker: h.kicker || first?.kicker }, { body: true }))
  const image = h.image || first?.image
  const out: Section[] = []
  if (title) out.push({ kind: 'heading', text: title })
  if (intro && hasContent(intro)) out.push({ kind: 'prose', body: intro })
  if (image?.url) out.push({ kind: 'image', image, caption: h.caption })
  if (h.video?.url || first?.video?.url) out.push({ kind: 'video', file: h.video || first?.video, poster: image })
  else if (h.embedUrl) out.push({ kind: 'video', embedUrl: h.embedUrl, poster: image })
  const rest = slides.slice(1).filter((sl) => sl.image?.url)
  if (rest.length) out.push({ kind: 'gallery', items: rest.map((sl) => ({ image: sl.image, caption: [sl.kicker, sl.heading, sl.text].filter(Boolean).join(' — ') || undefined })) })
  const seen = new Set<string>()
  const more = [...(h.buttons || []), ...slides.flatMap((sl) => [sl.link, sl.secondary])].filter((l): l is Link => {
    if (!l?.url || seen.has(`${l.url} ${l.label}`)) return false
    seen.add(`${l.url} ${l.label}`)
    return true
  })
  if (more.length) out.push({ kind: 'buttons', items: more })
  return out
}

/** Concatenate several rich-text bodies (undefined entries skipped). */
export function joinRich(...parts: (Rich | undefined)[]): Rich | undefined {
  const children = parts.flatMap((p) => (isRich(p) ? (p as any).root.children || [] : []))
  return children.length ? rich(children) : undefined
}

const linksList = (links: Link[] | undefined) => {
  const ls = (links || []).filter((l) => l?.url && l?.label)
  return ls.length ? [list(ls.map((l) => [linkNode(l)]))] : []
}

/** One list item per card: linked (or bold) title, then its small print and text. */
const cardList = (cards: Card[]) => {
  const items = cards
    .filter((c) => c.title)
    .map((c) => {
      const extra = [c.kicker, c.role, c.text, ...(c.meta || []), ...(c.tags || []).map((t) => t.label)].filter(Boolean).join(' — ')
      return [c.url ? linkNode({ label: c.title, url: c.url, newTab: c.newTab }) : textNode(c.title, 1), ...(extra ? [textNode(` — ${extra}`)] : [])]
    })
  return items.length ? [list(items)] : []
}

/**
 * Flatten sections into one rich-text body. Used where the target only accepts prose
 * (an OX accordion item / info panel). Content-bearing kinds become headings, paragraphs, lists,
 * quotes and images; live news / events feeds without manual items are skipped.
 */
export function sectionsToRich(sections: Section[]): Rich | undefined {
  const out: any[] = []
  const para = (t?: string) => {
    if (t && t.trim()) out.push(...(richFromText(t) as any).root.children)
  }
  const body = (r?: Rich) => {
    if (isRich(r)) out.push(...((r as any).root.children || []))
  }
  const title = (t?: string, tag: 'h3' | 'h4' = 'h3') => {
    if (t && t.trim()) out.push(heading(t.trim(), tag))
  }
  const image = (m?: any, caption?: string) => {
    if (m?.url) out.push(uploadNode(m, caption))
  }
  const statText = (i: { value: string; prefix?: string; suffix?: string }) => `${i.prefix || ''}${i.value}${i.suffix || ''}`
  for (const s of sections) {
    switch (s.kind) {
      case 'hero':
        title(s.title)
        para(s.kicker)
        if (s.body) body(s.body)
        else para(s.text)
        for (const sl of s.slides || []) {
          title(sl.heading, 'h4')
          para(sl.kicker)
          para(sl.text)
          image(sl.image)
          out.push(...linksList([...(sl.link ? [sl.link] : []), ...(sl.secondary ? [sl.secondary] : [])]))
        }
        if (!s.slides?.length) image(s.image, s.caption)
        else para(s.caption)
        para((s.meta || []).join(' · '))
        para([s.byline?.name, s.byline?.role].filter(Boolean).join(', '))
        out.push(...linksList([...(s.buttons || []), ...(s.tags || []).filter((t) => t.url)]))
        break
      case 'heading':
        title(s.text)
        break
      case 'prose':
        title(s.title)
        body(s.body)
        out.push(...linksList(s.buttons))
        break
      case 'notice':
        title(s.title, 'h4')
        body(s.body)
        break
      case 'quote':
        out.push(quote(s.cite ? `${s.text}\n— ${s.cite}` : s.text))
        break
      case 'quotes':
        title(s.title)
        para(s.intro)
        for (const q of s.items) {
          const cite = [q.name, q.role].filter(Boolean).join(', ')
          out.push(quote(cite ? `${q.text}\n— ${cite}` : q.text))
          image(q.image, cite || undefined)
        }
        out.push(...linksList(s.link ? [s.link] : []))
        break
      case 'image':
        if (s.image?.url) out.push(uploadNode(s.image, s.caption))
        out.push(...linksList(s.url ? [{ label: s.caption || s.url, url: s.url }] : []))
        break
      case 'feature':
        title(s.title)
        body(s.body)
        for (const c of s.contact || []) out.push(paragraph([c.url ? linkNode(c) : textNode(c.label || '')]))
        out.push(...linksList([...(s.link ? [s.link] : []), ...(s.links || []), ...(s.titleUrl ? [{ label: s.title, url: s.titleUrl }] : [])]))
        image(s.image)
        break
      case 'cta':
        title(s.title)
        para(s.text)
        out.push(...linksList([...(s.button ? [s.button] : []), ...(s.secondary ? [s.secondary] : [])]))
        image(s.image)
        break
      case 'links':
      case 'buttons':
        if (s.kind === 'links') {
          title(s.title)
          para(s.intro)
          out.push(...linksList(s.items.map((l) => (l.badge ? { ...l, label: `${l.label || l.url} (${l.badge})` } : l))))
          out.push(...linksList(s.more ? [s.more] : []))
        } else out.push(...linksList(s.items))
        break
      case 'select':
        title(s.title)
        out.push(...linksList(s.options))
        break
      case 'cards':
        title(s.title)
        para(s.intro)
        out.push(...cardList(s.items))
        for (const c of s.items) image(c.image, c.title)
        out.push(...linksList(s.link ? [s.link] : []))
        break
      case 'stats':
        title(s.title)
        para(s.intro)
        if (s.items.length) out.push(list(s.items.map((i) => [textNode(`${statText(i)} `, 1), textNode(i.note ? `${i.label} — ${i.note}` : i.label)])))
        out.push(...linksList([...(s.button ? [s.button] : []), ...(s.link ? [s.link] : [])]))
        image(s.image)
        break
      case 'table':
        if (s.caption) title(s.caption, 'h4')
        if (s.columns.some(Boolean)) out.push(paragraph([textNode(s.columns.filter(Boolean).join(' — '), 1)]))
        for (const r of s.rows) {
          const cells = r.filter((c) => c.text)
          if (cells.length) out.push(paragraph(cells.flatMap((c, i) => [...(i ? [textNode(' — ')] : []), c.url ? linkNode({ label: c.text, url: c.url }) : textNode(c.text)])))
        }
        break
      case 'accordion':
        title(s.title)
        body(s.intro)
        for (const it of s.items) {
          title(it.title, 'h4')
          body(it.body)
          body(sectionsToRich(it.children || []))
        }
        break
      case 'tabs':
        title(s.title)
        for (const t of s.items) {
          title(t.label)
          body(t.body)
          body(sectionsToRich(t.children))
        }
        break
      case 'columns':
        title(s.heading)
        body(sectionsToRich(s.main))
        body(sectionsToRich(s.aside))
        if (s.nav?.links.length) {
          title(s.nav.title, 'h4')
          out.push(...linksList(s.nav.links.flatMap((l) => [l, ...(l.children || [])])))
        }
        if (s.nav?.toc?.links.length) {
          title(s.nav.toc.title, 'h4')
          out.push(...linksList(s.nav.toc.links))
        }
        break
      case 'profile':
        title(s.name)
        para(s.role)
        image(s.image, s.name)
        body(s.bio)
        for (const c of s.contact || []) out.push(paragraph([c.url ? linkNode(c) : textNode(c.label || '')]))
        para((s.tags || []).filter((t) => !t.url).map((t) => t.label).join(' · '))
        out.push(...linksList([...(s.tags || []).filter((t) => t.url), ...(s.buttons || [])]))
        break
      case 'contacts':
        title(s.title)
        para(s.intro)
        for (const c of s.items) {
          title(c.title, 'h4')
          if (c.value) out.push(paragraph(c.url ? [linkNode({ label: c.value, url: c.url })] : inline(c.value)))
          else if (c.url) out.push(paragraph([linkNode({ label: c.url, url: c.url })]))
          para(c.text)
        }
        break
      case 'gallery':
        title(s.title)
        para(s.intro)
        for (const g of s.items) if ((g.large || g.image)?.url) out.push(uploadNode(g.large || g.image, g.caption))
        out.push(...linksList(s.items.filter((g) => g.url).map((g) => ({ label: g.label || g.caption || g.url, url: g.url }))))
        break
      case 'video':
        title(s.title)
        if (s.body) body(s.body)
        else para(s.text)
        image(s.poster, s.caption)
        if (s.embedUrl || s.file?.url) out.push(...linksList([{ label: s.caption || s.title || 'Watch the video', url: s.embedUrl || s.file.url }]))
        else para(s.caption)
        out.push(...linksList([...(s.transcript ? [s.transcript] : []), ...(s.tags || []).filter((t) => t.url)]))
        break
      case 'embed':
        if (s.src) out.push(...linksList([{ label: s.title || s.src, url: s.src, newTab: true }]))
        break
      case 'events':
        title(s.title)
        para(s.intro)
        for (const e of s.items || []) {
          const when = [e.date || [e.day, e.month].filter(Boolean).join(' '), e.time, e.place, ...(e.meta || [])].filter(Boolean).join(' · ')
          out.push(...linksList([{ label: [when, e.title].filter(Boolean).join(' · '), url: e.url || '#', newTab: e.newTab }]))
          para(e.text)
          image(e.image, e.title)
        }
        out.push(...linksList([...(s.link ? [s.link] : []), ...(s.links || [])]))
        break
      case 'news':
        title(s.title)
        para(s.intro)
        out.push(...linksList((s.items || []).map((c) => ({ label: c.title, url: c.url || '#' }))))
        out.push(...linksList(s.link ? [s.link] : []))
        break
      default:
        break
    }
  }
  return out.length ? rich(out) : undefined
}
