import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { cache } from 'react'
import {
  FALLBACK_ORDER,
  OWN_ONLY_SLUGS,
  duFooterWithFallback,
  duHeaderWithFallback,
  ubFooterWithFallback,
  ubHeaderWithFallback,
  otherLogo,
  oxFooterWithFallback,
  oxHeaderWithFallback,
  templateOf,
  translatePage,
  usfFooterWithFallback,
  usfHeaderWithFallback,
  uqFooterWithFallback,
  uqHeaderWithFallback,
  type TemplateKey,
} from './bridge'
import { getUqFooterData, getUqHeaderData, getUqPageBySlug } from './unique'
import { withoutMissingMedia } from './unique-media'

export async function getSafePayload() {
  try {
    return await getPayload({ config: configPromise })
  } catch (err) {
    console.warn('Payload CMS database not yet connected or initializing:', err)
    return null
  }
}

export async function getHeaderData() {
  const payload = await getSafePayload()
  if (!payload) return null
  try {
    return await payload.findGlobal({ slug: 'header' })
  } catch (e) {
    return null
  }
}

export async function getFooterData() {
  const payload = await getSafePayload()
  if (!payload) return null
  try {
    return await payload.findGlobal({ slug: 'footer' })
  } catch (e) {
    return null
  }
}

export async function getAlertsData() {
  const payload = await getSafePayload()
  if (!payload) return null
  try {
    return await payload.findGlobal({ slug: 'alerts' })
  } catch (e) {
    return null
  }
}

export async function getSiteSettingsData() {
  const payload = await getSafePayload()
  if (!payload) return null
  try {
    return await payload.findGlobal({ slug: 'site-settings' })
  } catch (e) {
    return null
  }
}

export async function getPageBySlug(slug: string) {
  const payload = await getSafePayload()
  if (!payload) return null
  try {
    const res = await payload.find({
      collection: 'pages',
      where: {
        slug: { equals: slug },
      },
      limit: 1,
    })
    return res.docs[0] || null
  } catch (e) {
    return null
  }
}

/** Template 1 listings skip Template-2-only demo items (`ox.t2Only`, see CONTRACT changelog). */
const notT2Only = { or: [{ 'ox.t2Only': { equals: false } }, { 'ox.t2Only': { exists: false } }] } as const

export async function getLatestNews(limit = 4) {
  const payload = await getSafePayload()
  if (!payload) return []
  const run = (extra?: object) =>
    payload.find({
      collection: 'news',
      where: { and: [{ status: { equals: 'published' } }, ...(extra ? [extra] : [])] } as any,
      sort: '-publishedAt',
      limit,
    })
  try {
    return (await run(notT2Only)).docs
  } catch (e) {
    try {
      return (await run()).docs
    } catch {
      return []
    }
  }
}

export async function getUpcomingEvents(limit = 4) {
  const payload = await getSafePayload()
  if (!payload) return []
  const run = (where?: object) => payload.find({ collection: 'events', sort: 'startDate', limit, ...(where ? { where: where as any } : {}) })
  try {
    return (await run(notT2Only)).docs
  } catch (e) {
    try {
      return (await run()).docs
    } catch {
      return []
    }
  }
}


export async function getNewsBySlug(slug: string) {
  const payload = await getSafePayload()
  if (!payload) return null
  try {
    const res = await payload.find({
      collection: 'news',
      where: { slug: { equals: slug }, status: { equals: 'published' } },
      limit: 1,
    })
    return res.docs[0] || null
  } catch (e) {
    return null
  }
}

/* ===========================================================================
 * Template 2 (ox) getters — cached per request (React cache) so the layout, the
 * page and nested blocks can share them without extra queries.
 * ========================================================================= */
const findOxGlobal = cache(async (slug: 'ox-theme-settings' | 'ox-header' | 'ox-footer') => {
  const payload = await getSafePayload()
  if (!payload) return null
  try {
    return await payload.findGlobal({ slug, depth: 2 })
  } catch (e) {
    return null
  }
})

export const getOxThemeSettings = () => findOxGlobal('ox-theme-settings')
export const getOxHeaderData = () => findOxGlobal('ox-header')
export const getOxFooterData = () => findOxGlobal('ox-footer')

export const getOxPageBySlug = cache(async (slug: string) => {
  const payload = await getSafePayload()
  if (!payload) return null
  try {
    const res = await payload.find({
      collection: 'ox-pages',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 2,
    })
    return res.docs[0] || null
  } catch (e) {
    return null
  }
})

/* ===========================================================================
 * Shared content across templates (src/lib/bridge). A slug renders the active
 * template's own page when it exists; otherwise the first page with the same slug
 * in FALLBACK_ORDER (Template 4 — the hub — first) is translated into the active
 * template's blocks at render time. Every route resolves pages through here.
 * ========================================================================= */
const getUsfPageCached = cache((slug: string) => getPageBySlug(slug))

export const getUbPageBySlug = cache(async (slug: string) => {
  const payload = await getSafePayload()
  if (!payload) return null
  try {
    const res = await payload.find({ collection: 'ub-pages', where: { slug: { equals: slug } }, limit: 1, depth: 2 })
    return res.docs[0] || null
  } catch (e) {
    return null
  }
})

/* Template 5 (du) getters — defined before PAGE_OF, which references getDuPageBySlug. */
const findDuGlobal = cache(async (slug: 'du-theme-settings' | 'du-header' | 'du-footer' | 'du-grievance-settings') => {
  const payload = await getSafePayload()
  if (!payload) return null
  try {
    return await payload.findGlobal({ slug: slug as any, depth: 2 })
  } catch (e) {
    return null
  }
})
export const getDuThemeSettings = () => findDuGlobal('du-theme-settings')
export const getDuHeaderData = () => findDuGlobal('du-header')
export const getDuFooterData = () => findDuGlobal('du-footer')
export const getDuGrievanceSettingsData = () => findDuGlobal('du-grievance-settings')

/** When Template 5 content last changed: the newest of any du-page and the header / footer globals. */
export const getDuLastUpdated = cache(async (): Promise<string | null> => {
  const payload = await getSafePayload()
  if (!payload) return null
  try {
    const [page, header, footer] = await Promise.all([
      payload.find({ collection: 'du-pages', sort: '-updatedAt', limit: 1, depth: 0, select: { updatedAt: true } as any }),
      findDuGlobal('du-header'),
      findDuGlobal('du-footer'),
    ])
    const dates = [page.docs[0]?.updatedAt, (header as any)?.updatedAt, (footer as any)?.updatedAt].filter(Boolean).map((d) => new Date(d as string).getTime())
    return dates.length ? new Date(Math.max(...dates)).toISOString() : null
  } catch {
    return null
  }
})

export const getDuPageBySlug = cache(async (slug: string) => {
  const payload = await getSafePayload()
  if (!payload) return null
  try {
    const res = await payload.find({ collection: 'du-pages', where: { slug: { equals: slug } }, limit: 1, depth: 2 })
    return res.docs[0] || null
  } catch (e) {
    return null
  }
})

// `unique` is wrapped: ./unique imports this module, so when ./unique loads first (the frontend layout imports
// @/lib/unique before @/lib/payload) getUqPageBySlug is not initialised yet while this line runs, and reading it
// here throws "Cannot access … before initialization" on every page of the production build.
const PAGE_OF: Record<TemplateKey, (slug: string) => Promise<any>> = { usf: getUsfPageCached, ox: getOxPageBySlug, ub: getUbPageBySlug, unique: (slug) => getUqPageBySlug(slug), du: getDuPageBySlug }

/** Page collection of each template. */
export const PAGE_COLLECTION: Record<TemplateKey, 'pages' | 'ox-pages' | 'ub-pages' | 'uq-pages' | 'du-pages'> = {
  usf: 'pages',
  ox: 'ox-pages',
  ub: 'ub-pages',
  unique: 'uq-pages',
  du: 'du-pages',
}

export const resolvePage = cache(async (slug: string, template: TemplateKey): Promise<any | null> => {
  const own = await PAGE_OF[template](slug)
  if (own) return withoutMissingMedia(own)
  // A template's 404 page is its own design: never borrowed from another template.
  if (OWN_ONLY_SLUGS.has(slug)) return null
  for (const from of FALLBACK_ORDER[template]) {
    const other = await PAGE_OF[from](slug)
    if (other) return translatePage(withoutMissingMedia(other as any), from, template)
  }
  return null
})

/* Template 3 (ub) globals */
const findUbGlobal = cache(async (slug: 'ub-theme-settings' | 'ub-header' | 'ub-footer') => {
  const payload = await getSafePayload()
  if (!payload) return null
  try {
    return await payload.findGlobal({ slug, depth: 2 })
  } catch (e) {
    return null
  }
})
export const getUbThemeSettings = () => findUbGlobal('ub-theme-settings')

/**
 * Header / footer data for the active template, empty content filled from the other templates.
 * Template 4 (the hub) fills first after the template's own value; the raw `uq-*` globals are passed
 * (not the filled ones) so the fills never cycle.
 */
export const getChrome = cache(async (template: TemplateKey) => {
  const raw = await Promise.all([
    getSiteSettingsData(),
    getHeaderData(),
    getFooterData(),
    getOxHeaderData(),
    getOxFooterData(),
    getUqHeaderData(),
    getUqFooterData(),
    getDuHeaderData(),
    getDuFooterData(),
  ])
  const [settings, usfHeader, usfFooter, oxHeader, oxFooter, uqHeader, uqFooter, duHeader, duFooter] = raw.map((d) =>
    d ? withoutMissingMedia(d) : d,
  )
  if (template === 'ox') {
    return {
      header: oxHeaderWithFallback(oxHeader, usfHeader, settings, uqHeader, duHeader),
      footer: oxFooterWithFallback(oxFooter, usfFooter, settings, uqFooter, duFooter),
      otherLogo: null,
    }
  }
  if (template === 'unique') {
    // Template 4 is the hub: it also takes Template 3 and Template 5 header / footer content.
    const [rawUbHeader, rawUbFooter] = await Promise.all([findUbGlobal('ub-header'), findUbGlobal('ub-footer')])
    const ubHeader = rawUbHeader ? withoutMissingMedia(rawUbHeader) : rawUbHeader
    const ubFooter = rawUbFooter ? withoutMissingMedia(rawUbFooter) : rawUbFooter
    const filledOxH = oxHeaderWithFallback(oxHeader, usfHeader, settings, undefined, duHeader)
    const filledOxF = oxFooterWithFallback(oxFooter, usfFooter, settings, undefined, duFooter)
    return {
      header: uqHeaderWithFallback(uqHeader, filledOxH, usfHeader, ubHeader, duHeader),
      footer: uqFooterWithFallback(uqFooter, filledOxF, usfFooter, ubFooter, duFooter),
      otherLogo: null,
    }
  }
  if (template === 'ub') {
    const [rawUbHeader, rawUbFooter] = await Promise.all([findUbGlobal('ub-header'), findUbGlobal('ub-footer')])
    const ubHeader = rawUbHeader ? withoutMissingMedia(rawUbHeader) : rawUbHeader
    const ubFooter = rawUbFooter ? withoutMissingMedia(rawUbFooter) : rawUbFooter
    const filledOxH = oxHeaderWithFallback(oxHeader, usfHeader, settings, undefined, duHeader)
    const filledOxF = oxFooterWithFallback(oxFooter, usfFooter, settings, undefined, duFooter)
    return {
      header: ubHeaderWithFallback(ubHeader, filledOxH, uqHeader, duHeader),
      footer: ubFooterWithFallback(ubFooter, filledOxF, uqFooter, usfFooter, duFooter),
      otherLogo: null,
    }
  }
  if (template === 'du') {
    return {
      header: duHeaderWithFallback(duHeader, usfHeader, oxHeader, uqHeader),
      footer: duFooterWithFallback(duFooter, usfFooter, oxFooter, uqFooter),
      otherLogo: null,
    }
  }
  return {
    header: usfHeaderWithFallback(usfHeader, oxHeader, uqHeader, duHeader),
    footer: usfFooterWithFallback(usfFooter, oxFooter, uqFooter, duFooter),
    otherLogo: otherLogo.forUsf(oxHeader, oxFooter, uqHeader, uqFooter, duHeader, duFooter),
  }
})

/** Published news, newest first (Template 2 listings). */
export const getOxNews = cache(async (limit = 100) => {
  const payload = await getSafePayload()
  if (!payload) return []
  try {
    const res = await payload.find({
      collection: 'news',
      where: { status: { equals: 'published' } },
      sort: '-publishedAt',
      limit,
      depth: 1,
    })
    return res.docs
  } catch (e) {
    return []
  }
})

/** Events: upcoming (soonest first, from today) or past (newest first). */
export const getOxEvents = cache(async (mode: 'upcoming' | 'past' = 'upcoming', limit = 100) => {
  const payload = await getSafePayload()
  if (!payload) return []
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)
  try {
    const res = await payload.find({
      collection: 'events',
      where:
        mode === 'upcoming'
          ? { or: [{ startDate: { greater_than_equal: today.toISOString() } }, { endDate: { greater_than_equal: today.toISOString() } }] }
          : { startDate: { less_than: today.toISOString() } },
      sort: mode === 'upcoming' ? 'startDate' : '-startDate',
      limit,
      depth: 1,
    })
    return res.docs
  } catch (e) {
    return []
  }
})

export const getEventBySlug = cache(async (slug: string) => {
  const payload = await getSafePayload()
  if (!payload) return null
  try {
    const res = await payload.find({ collection: 'events', where: { slug: { equals: slug } }, limit: 1, depth: 1 })
    return res.docs[0] || null
  } catch (e) {
    return null
  }
})

/**
 * Pages whose title / meta description match `term`, as the active `template` shows them: its own
 * pages first, then the other templates' pages in FALLBACK_ORDER (the content bridge), one result per
 * slug. A borrowed page is listed only when no template earlier in that order owns the slug (that
 * owner's page is the one rendered there), and a template's 404 page is never borrowed.
 */
export async function searchPages(term: string, template: TemplateKey): Promise<any[]> {
  const payload = await getSafePayload()
  if (!payload || !term) return []
  const order = [template, ...FALLBACK_ORDER[template]]
  const where = { or: [{ title: { like: term } }, { metaDescription: { like: term } }] }
  const select = { title: true, slug: true, metaDescription: true }
  const hits: any[][] = await Promise.all(
    order.map((t) =>
      payload
        .find({ collection: PAGE_COLLECTION[t], where, limit: 200, depth: 0, select } as any)
        .then((r) => r.docs as any[])
        .catch(() => [] as any[]),
    ),
  )
  const borrowed = [...new Set(hits.slice(1).flat().map((d) => d?.slug).filter((s): s is string => typeof s === 'string' && Boolean(s)))]
  // owners[i] = the borrowed slugs that template order[i] owns (whether or not its page matched).
  const owners: Set<string>[] = borrowed.length
    ? await Promise.all(
        order.slice(0, -1).map((t) =>
          payload
            .find({ collection: PAGE_COLLECTION[t], where: { slug: { in: borrowed } }, limit: borrowed.length, depth: 0, select: { slug: true } } as any)
            .then((r) => new Set<string>((r.docs as any[]).map((d) => d.slug)))
            .catch(() => new Set<string>()),
        ),
      )
    : []
  const seen = new Set<string>()
  const pages: any[] = [...hits[0]]
  for (const d of hits[0]) if (d?.slug) seen.add(d.slug)
  hits.slice(1).forEach((docs, k) => {
    const i = k + 1
    for (const d of docs) {
      const slug = d?.slug
      if (!slug || seen.has(slug) || OWN_ONLY_SLUGS.has(slug)) continue
      if (owners.slice(0, i).some((o) => o.has(slug))) continue
      seen.add(slug)
      pages.push(d)
    }
  })
  return pages
}

/**
 * Site search for Template 2, also used by Template 3's search results block: the pages the active
 * template shows (own + every other template's through the content bridge), news and events whose
 * text matches `q`.
 */
export const oxSearch = cache(async (q: string) => {
  const payload = await getSafePayload()
  const empty = { pages: [] as any[], news: [] as any[], events: [] as any[] }
  if (!payload || !q.trim()) return empty
  const term = q.trim()
  const t = templateOf(await getSiteSettingsData())
  const template: TemplateKey = t === 'ub' || t === 'du' || t === 'unique' || t === 'usf' ? t : 'ox'
  try {
    const [pages, news, events] = await Promise.all([
      searchPages(term, template),
      payload.find({
        collection: 'news',
        where: { and: [{ status: { equals: 'published' } }, { or: [{ title: { like: term } }, { excerpt: { like: term } }, { category: { like: term } }] }] },
        sort: '-publishedAt',
        limit: 200,
        depth: 1,
      }),
      payload.find({
        collection: 'events',
        where: { or: [{ title: { like: term } }, { description: { like: term } }, { location: { like: term } }] },
        sort: 'startDate',
        limit: 200,
        depth: 0,
      }),
    ])
    return { pages, news: news.docs, events: events.docs }
  } catch (e) {
    return empty
  }
})

/** Returns the populated media doc, or null when unset / unpopulated (id only). */
export function mediaOf(m: unknown): { url?: string | null; alt?: string | null } | null {
  return m && typeof m === 'object' ? (m as any) : null
}
