import { getPayload } from 'payload'
import configPromise from '@payload-config'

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

export async function getLatestNews(limit = 4) {
  const payload = await getSafePayload()
  if (!payload) return []
  try {
    const res = await payload.find({
      collection: 'news',
      where: {
        status: { equals: 'published' },
      },
      sort: '-publishedAt',
      limit,
    })
    return res.docs
  } catch (e) {
    return []
  }
}

export async function getUpcomingEvents(limit = 4) {
  const payload = await getSafePayload()
  if (!payload) return []
  try {
    const res = await payload.find({
      collection: 'events',
      sort: 'startDate',
      limit,
    })
    return res.docs
  } catch (e) {
    return []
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

/** Returns the populated media doc, or null when unset / unpopulated (id only). */
export function mediaOf(m: unknown): { url?: string | null; alt?: string | null } | null {
  return m && typeof m === 'object' ? (m as any) : null
}
