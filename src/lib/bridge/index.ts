/**
 * Content bridge: write content once, in either template, and every other template renders it.
 *
 *   resolve order for a slug (see src/lib/payload.ts → resolvePage):
 *     1. the active template's own page (always wins — that is the per-template override)
 *     2. the same slug in another template, translated block-by-block through canonical sections
 *
 * Nothing is copied or saved: translation happens at render time, so edits to the source page show
 * up in every template immediately and media is shared (both renderers accept any upload doc).
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { oxToSections, sectionsToOx } from './ox'
import { sectionsToUsf, usfToSections } from './usf'
import { sectionsToUb, ubToSections } from './ub'
import { sectionsToUq, uqToSections } from './unique'
import { duToSections, sectionsToDu } from './du'
import type { Section, TemplateKey } from './types'

export type { Section, TemplateKey } from './types'
export { TEMPLATES } from './types'
export * from './globals'

const READ: Record<TemplateKey, (blocks: unknown) => Section[]> = { usf: usfToSections, ox: oxToSections, ub: ubToSections, unique: uqToSections, du: duToSections }
const WRITE: Record<TemplateKey, (sections: Section[]) => any[]> = { usf: (s) => sectionsToUsf(s), ox: (s) => sectionsToOx(s), ub: (s) => sectionsToUb(s), unique: (s) => sectionsToUq(s), du: (s) => sectionsToDu(s) }

const KNOWN = new Set<string>(['ox', 'ub', 'unique', 'du'])
export const templateOf = (settings: any): TemplateKey => (KNOWN.has(settings?.siteTemplate) ? settings.siteTemplate : 'usf')

/**
 * Where a template looks for a slug it does not own, in order (closest design first).
 * Template 4 (unique) reads every other template but is read by none, so adding it changed nothing
 * for usf / ox / ub. It reads the default template (usf) first: that is where a site's own content
 * lives, while Template 2 / 3 pages are often their prototype demo pages.
 */
export const FALLBACK_ORDER: Record<TemplateKey, TemplateKey[]> = { usf: ['ox', 'ub'], ox: ['usf', 'ub'], ub: ['ox', 'usf'], unique: ['usf', 'ox', 'ub'], du: ['ox', 'usf', 'ub', 'unique'] }

/** A template's blocks → the template-neutral sections. */
export const toSections = (blocks: unknown, from: TemplateKey) => READ[from](blocks)

/** Re-express one template's layout blocks with another template's blocks. */
export function translateLayout(blocks: unknown, from: TemplateKey, to: TemplateKey): any[] {
  if (from === to) return Array.isArray(blocks) ? blocks : []
  const sections = READ[from](blocks)
  // Template 2 interior pages always open with a page hero (proto-ox); add one from the page title.
  // Template 3 interior pages open with the serif title + lead header the same way.
  if ((to === 'ox' || to === 'ub' || to === 'unique') && !sections.some((x) => x.kind === 'hero')) sections.unshift({ kind: 'hero', style: 'page' })
  return WRITE[to](sections)
}

/**
 * A page document from template `from`, presented as a page of template `to`.
 * `bridgedFrom` marks it so routes can tell a translated page from a native one.
 */
/** Other templates' institution wording → University of Delhi (text values only; URLs/ids untouched). */
const DU_TEXT_KEYS = new Set(['text', 'label', 'title', 'heading', 'kicker', 'caption', 'alt', 'summary', 'description', 'meta', 'name', 'subtitle', 'intro'])
const DU_WORDS: [RegExp, string][] = [
  [/University of South Florida/g, 'University of Delhi'],
  [/\bUSF\b/g, 'DU'],
  [/\bSouth Florida\b/g, 'Delhi'],
  [/\bTampa Bay\b/g, 'Delhi'],
  [/\b(Tampa|Florida)\b/g, 'Delhi'],
  [/\bBulls\b/g, 'DU students'],
]
const duWords = (s: string) => DU_WORDS.reduce((acc, [re, to]) => acc.replace(re, to), s)
/** A link that only makes sense for USF (its own site or its /about-usf pages). */
const usfOnly = (x: any) => Boolean(x && typeof x === 'object' && /usf\.edu|\/about-usf|\/usf-/i.test(String(x.url || x.href || '')))
function duBrand<V>(v: V, key = ''): V {
  if (typeof v === 'string') return (DU_TEXT_KEYS.has(key) ? duWords(v) : v) as V
  if (Array.isArray(v)) return v.filter((x) => !usfOnly(x)).map((x) => duBrand(x, key)) as V
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, duBrand(x, k)])) as V
  return v
}

export function translatePage<T extends Record<string, any>>(doc: T, from: TemplateKey, to: TemplateKey): T & { bridgedFrom: TemplateKey } {
  const out = {
    ...doc,
    layout: translateLayout(doc.layout, from, to),
    breadcrumbs: Array.isArray(doc.breadcrumbs) ? doc.breadcrumbs : [],
    bridgedFrom: from,
  }
  // Content comes from the other template; the wording is University of Delhi's.
  return to === 'du' || to === 'ub' ? { ...out, title: duWords(String(doc.title ?? '')), layout: duBrand(out.layout), breadcrumbs: duBrand(out.breadcrumbs) } : out
}

/** True when a (translated) Template 1 layout contains blocks that need the live news / events lists. */
export const needsFeeds = (blocks: unknown) => /"blockType":"(featuredNews|eventsFeed)"/.test(JSON.stringify(blocks ?? []))
