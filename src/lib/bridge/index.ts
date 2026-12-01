/**
 * Content bridge: write content once, in any template, and every other template renders it.
 * Template 4 (unique) is the hub: every template reads it first, and it reads every template.
 *
 *   resolve order for a slug (see src/lib/payload.ts → resolvePage):
 *     1. the active template's own page (always wins — that is the per-template override)
 *     2. the same slug in another template (FALLBACK_ORDER, Template 4 first), translated
 *        block-by-block through canonical sections
 *
 * Nothing is copied or saved: translation happens at render time, so edits to the source page show
 * up in every template immediately and media is shared (every renderer accepts any upload doc).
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
 * Where a template looks for a slug it does not own, in order. Template 4 (unique) is the hub:
 * Templates 1–3 read it first, then the remaining templates (closest design first). Template 4 reads
 * the default template (usf) first: that is where a site's own content lives, while Template 2 / 3
 * pages are often their prototype demo pages. Every page of every template is therefore reachable
 * from every template; a template's own page for a slug always wins.
 */
export const FALLBACK_ORDER: Record<TemplateKey, TemplateKey[]> = {
  usf: ['du', 'unique', 'ox', 'ub'],
  ox: ['du', 'usf', 'unique', 'ub'],
  ub: ['du', 'usf', 'unique', 'ox'],
  unique: ['du', 'usf', 'ox', 'ub'],
  du: ['usf', 'unique', 'ox', 'ub'],
}

/**
 * Slugs that are never borrowed from another template: each template keeps its own 404 design
 * (`not-found` is the editable 404 page of Templates 2–4, not content to share).
 */
export const OWN_ONLY_SLUGS: ReadonlySet<string> = new Set(['not-found'])

/** A template's blocks → the template-neutral sections. */
export const toSections = (blocks: unknown, from: TemplateKey) => READ[from](blocks)

/** Re-express one template's layout blocks with another template's blocks. */
export function translateLayout(blocks: unknown, from: TemplateKey, to: TemplateKey): any[] {
  if (from === to) return Array.isArray(blocks) ? blocks : []
  const sections = READ[from](blocks)
  // Template 2 interior pages always open with a page hero (proto-ox); add one from the page title.
  // Template 3 / 4 interior pages open with a title header the same way. Template 1 pages do not
  // (its interior pages start with the content / breadcrumbs), so nothing is added for usf.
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
