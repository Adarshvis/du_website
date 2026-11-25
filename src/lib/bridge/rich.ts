/**
 * Lexical (Payload rich text) helpers for the content bridge.
 *
 * Both templates store rich text as Lexical JSON, so prose moves between them unchanged. These
 * helpers cover the gaps: plain-text ⇄ rich text for fields that are a textarea in one template and
 * rich text in the other, and turning a list of sections into one rich-text body (an OX accordion
 * item can hold only rich text, a USF accordion panel holds blocks).
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Link, Rich, Section } from './types'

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

/**
 * Node-level clean-up when rich text crosses templates:
 *  - OX-only Lexical blocks (oxLead / oxBreakout) become plain paragraphs for Template 1;
 *  - unknown custom blocks are dropped instead of rendering as "unknown node".
 */
export function portableRich(data: unknown, to: 'usf' | 'ox' | 'ub' | 'unique'): Rich | undefined {
  if (!isRich(data)) return undefined
  // Template 4 (unique) uses the Template 2 rich-text model with its own block / media names.
  if (to === 'unique') return uniqueRich(portableRich(data, 'ox'))
  const fix = (nodes: any[]): any[] =>
    nodes.flatMap((n) => {
      if (!n || typeof n !== 'object') return []
      if (n.type === 'block') {
        const bt = n.fields?.blockType
        if (to === 'ox' && (bt === 'oxLead' || bt === 'oxBreakout')) return [n]
        return typeof n.fields?.text === 'string' && n.fields.text.trim() ? [paragraph(inline(n.fields.text.trim()))] : []
      }
      if (to === 'ox' && n.type === 'heading') {
        // Clamp heading levels to h2, h3, h4 for Template 2 (oxEditor only enables h2-h4)
        const tag = n.tag === 'h1' ? 'h2' : (n.tag === 'h5' || n.tag === 'h6') ? 'h4' : (n.tag || 'h2')
        return [{
          ...n,
          tag,
          children: Array.isArray(n.children) ? fix(n.children) : [],
        }]
      }
      if (to === 'ox' && n.type === 'upload') {
        return [{
          ...n,
          relationTo: 'ox-media',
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

/** Concatenate several rich-text bodies (undefined entries skipped). */
export function joinRich(...parts: (Rich | undefined)[]): Rich | undefined {
  const children = parts.flatMap((p) => (isRich(p) ? (p as any).root.children || [] : []))
  return children.length ? rich(children) : undefined
}

const linksList = (links: Link[] | undefined) => {
  const ls = (links || []).filter((l) => l?.url && l?.label)
  return ls.length ? [list(ls.map((l) => [linkNode(l)]))] : []
}

/**
 * Flatten sections into one rich-text body. Used where the target only accepts prose
 * (an OX accordion item / info panel). Content-bearing kinds become headings, paragraphs, lists,
 * quotes and images; purely dynamic kinds (live news / events feeds) are skipped.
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
  for (const s of sections) {
    switch (s.kind) {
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
      case 'image':
        if (s.image?.url) out.push(uploadNode(s.image, s.caption))
        break
      case 'feature':
        title(s.title)
        body(s.body)
        out.push(...linksList([...(s.link ? [s.link] : []), ...(s.links || [])]))
        break
      case 'cta':
        title(s.title)
        para(s.text)
        out.push(...linksList(s.button ? [s.button] : []))
        break
      case 'links':
      case 'buttons':
        if (s.kind === 'links') {
          title(s.title)
          para(s.intro)
        }
        out.push(...linksList(s.items))
        break
      case 'cards':
        title(s.title)
        para(s.intro)
        out.push(...linksList(s.items.map((c) => ({ label: c.title, url: c.url || '', newTab: c.newTab }))))
        break
      case 'stats':
        title(s.title)
        if (s.items.length) out.push(list(s.items.map((i) => [textNode(`${i.value} `, 1), textNode(i.label)])))
        break
      case 'table':
        if (s.caption) title(s.caption, 'h4')
        for (const r of s.rows) para(r.map((c) => c.text).filter(Boolean).join(' — '))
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
        for (const t of s.items) {
          title(t.label)
          body(t.body)
          body(sectionsToRich(t.children))
        }
        break
      case 'columns':
        body(sectionsToRich(s.main))
        body(sectionsToRich(s.aside))
        break
      case 'profile':
        title(s.name)
        para(s.role)
        body(s.bio)
        break
      case 'contacts':
        title(s.title)
        for (const c of s.items) para([c.title, c.value, c.text].filter(Boolean).join('\n'))
        break
      case 'gallery':
        title(s.title)
        for (const g of s.items) if (g.image?.url) out.push(uploadNode(g.image, g.caption))
        break
      case 'video':
        title(s.title)
        para(s.text)
        if (s.embedUrl) out.push(...linksList([{ label: s.caption || s.title || 'Watch the video', url: s.embedUrl }]))
        break
      case 'embed':
        if (s.src) out.push(...linksList([{ label: s.title || s.src, url: s.src, newTab: true }]))
        break
      case 'events':
        title(s.title)
        for (const e of s.items || []) out.push(...linksList([{ label: [e.date, e.title].filter(Boolean).join(' · '), url: e.url || '#' }]))
        break
      case 'news':
        title(s.title)
        out.push(...linksList((s.items || []).map((c) => ({ label: c.title, url: c.url || '#' }))))
        break
      default:
        break
    }
  }
  return out.length ? rich(out) : undefined
}
