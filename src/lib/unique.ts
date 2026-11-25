/**
 * Template 4 ("Unique") data getters — cached per request (React cache) so the layout, the page and
 * nested blocks share them. Unique owns its pages / media / globals (`uq-*`); News and Events are the
 * shared collections every template lists.
 */
import { cache } from 'react'
import { getSafePayload } from './payload'
import { withoutMissingMedia } from './unique-media'

const findUqGlobal = cache(async (slug: 'uq-theme-settings' | 'uq-header' | 'uq-footer') => {
  const payload = await getSafePayload()
  if (!payload) return null
  try {
    return withoutMissingMedia(await payload.findGlobal({ slug, depth: 2 }))
  } catch {
    return null
  }
})

export const getUqThemeSettings = () => findUqGlobal('uq-theme-settings')
export const getUqHeaderData = () => findUqGlobal('uq-header')
export const getUqFooterData = () => findUqGlobal('uq-footer')

export const getUqPageBySlug = cache(async (slug: string) => {
  const payload = await getSafePayload()
  if (!payload) return null
  try {
    const res = await payload.find({ collection: 'uq-pages', where: { slug: { equals: slug } }, limit: 1, depth: 2 })
    return withoutMissingMedia(res.docs[0] || null)
  } catch {
    return null
  }
})

/** Published news, newest first. */
export const getUqNews = cache(async (limit = 100) => {
  const payload = await getSafePayload()
  if (!payload) return []
  try {
    const res = await payload.find({ collection: 'news', where: { status: { equals: 'published' } }, sort: '-publishedAt', limit, depth: 1 })
    return withoutMissingMedia(res.docs)
  } catch {
    return []
  }
})

/** Events: upcoming (soonest first, from today) or past (newest first). */
export const getUqEvents = cache(async (mode: 'upcoming' | 'past' = 'upcoming', limit = 100) => {
  const payload = await getSafePayload()
  if (!payload) return []
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)
  const iso = today.toISOString()
  try {
    const res = await payload.find({
      collection: 'events',
      where: mode === 'upcoming' ? { or: [{ startDate: { greater_than_equal: iso } }, { endDate: { greater_than_equal: iso } }] } : { startDate: { less_than: iso } },
      sort: mode === 'upcoming' ? 'startDate' : '-startDate',
      limit,
      depth: 1,
    })
    return withoutMissingMedia(res.docs)
  } catch {
    return []
  }
})

/**
 * Site search: Unique pages + the pages of the other templates it shows through the content bridge
 * (slugs Unique does not own), published news and events whose text matches `q`.
 */
export const uqSearch = cache(async (q: string) => {
  const payload = await getSafePayload()
  const empty = { pages: [] as any[], news: [] as any[], events: [] as any[] }
  const term = q.trim()
  if (!payload || !term) return empty
  const select = { title: true, slug: true, metaDescription: true }
  const pageWhere = { or: [{ title: { like: term } }, { metaDescription: { like: term } }] }
  const findPages = (collection: 'uq-pages' | 'ox-pages' | 'ub-pages' | 'pages') =>
    payload
      .find({ collection, where: pageWhere, limit: 200, depth: 0, select } as any)
      .then((r) => r.docs as any[])
      .catch(() => [] as any[])
  try {
    const [own, ox, ub, usf, news, events] = await Promise.all([
      findPages('uq-pages'),
      findPages('ox-pages'),
      findPages('ub-pages'),
      findPages('pages'),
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
    // One result per slug, in bridge order (own page first, then usf → ox → ub).
    const seen = new Set<string>()
    const pages = [...own, ...usf, ...ox, ...ub].filter((d) => d?.slug && !seen.has(d.slug) && seen.add(d.slug))
    return withoutMissingMedia({ pages, news: news.docs, events: events.docs })
  } catch {
    return empty
  }
})
