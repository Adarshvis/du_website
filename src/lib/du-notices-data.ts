/**
 * Template 5 notices → the blocks that show them. Page routes call withDuNoticeFeeds(page) before rendering,
 * so the block components never import the Payload client (same pattern as the Site Map block).
 *
 * While Template 5 → Notices is empty, nothing is attached and the home block keeps showing its own
 * typed-in tabs, so the site never goes blank before the import.
 */
import { getSafePayload } from './payload'
import { HOME_LIMIT, HOME_TAB_ORDER, NOTICE_CATEGORIES, categoryLabel, isArchived, isNew, isTabFresh } from './du-notices'

export type FeedItem = {
  title: string
  url: string
  postedOn: string
  category: string
  isNew: boolean
  isPdf: boolean
  archived: boolean
}
export type FeedTab = { key: string; label: string; items: FeedItem[]; total: number; viewAll: { label: string; url: string } }
export type HomeFeed = { tabs: FeedTab[]; events: { items: FeedItem[]; total: number; viewAll: { label: string; url: string } } }

const PUBLISHED = { _status: { equals: 'published' } }
const SORT = ['-pinned', '-postedOn']

function toItem(d: any): FeedItem {
  const fileUrl = d?.file && typeof d.file === 'object' ? String(d.file.url || '') : ''
  const url = String(d?.url || '').trim() || fileUrl
  const isPdf = /\.pdf(\?|#|$)/i.test(url) || (typeof d?.file === 'object' && d.file?.mimeType === 'application/pdf')
  return {
    title: String(d?.title || ''),
    url,
    postedOn: String(d?.postedOn || ''),
    category: String(d?.category || ''),
    isNew: isNew(d?.postedOn),
    isPdf,
    archived: isArchived(d?.postedOn),
  }
}

/** Home page: Latest + one tab per category (fresh ones only), and the events box. Null when there are no notices. */
export async function getHomeNoticeFeed(): Promise<HomeFeed | null> {
  const payload = await getSafePayload()
  if (!payload) return null
  try {
    const any = await payload.count({ collection: 'du-notices', where: PUBLISHED })
    if (!any.totalDocs) return null
    const nonEvents = { and: [PUBLISHED, { category: { not_equals: 'events' } }] }
    const query = (where: any) => payload.find({ collection: 'du-notices', where, sort: SORT, limit: HOME_LIMIT, depth: 1, pagination: true })
    const [latest, allNotices, events, ...cats] = await Promise.all([
      query({ and: [nonEvents, { showInLatest: { equals: true } }] }),
      payload.count({ collection: 'du-notices', where: nonEvents }),
      query({ and: [PUBLISHED, { category: { equals: 'events' } }] }),
      ...NOTICE_CATEGORIES.filter((c) => c.value !== 'events').map((c) => query({ and: [PUBLISHED, { category: { equals: c.value } }] })),
    ])
    const byKey: Record<string, { docs: any[]; totalDocs: number }> = { latest }
    NOTICE_CATEGORIES.filter((c) => c.value !== 'events').forEach((c, i) => (byKey[c.value] = cats[i]))

    const tabs: FeedTab[] = []
    for (const key of HOME_TAB_ORDER) {
      const r = byKey[key]
      if (!r?.docs.length) continue
      const items = r.docs.map(toItem)
      // a category tab hides itself when its newest notice is over a year old (Latest is hand-picked: always shown)
      const newest = items.reduce((m, it) => (it.postedOn > m ? it.postedOn : m), '')
      if (key !== 'latest' && !isTabFresh(newest)) continue
      const label = categoryLabel(key)
      tabs.push({
        key,
        label,
        items,
        total: r.totalDocs,
        viewAll:
          key === 'latest'
            ? { label: `All notices (${allNotices.totalDocs})`, url: '/news' }
            : { label: `All ${label.toLowerCase()} (${r.totalDocs})`, url: `/news?category=${key}` },
      })
    }
    return {
      tabs,
      events: { items: events.docs.map(toItem), total: events.totalDocs, viewAll: { label: `All events (${events.totalDocs})`, url: '/events' } },
    }
  } catch (err) {
    console.warn('[du] notices feed unavailable:', err)
    return null
  }
}

/** /news (every category but Events) or /events (or custom incCats): every published notice, newest first. Null when empty. */
export async function getNoticeList(scope: 'notices' | 'events', incCats?: string[]): Promise<FeedItem[] | null> {
  const payload = await getSafePayload()
  if (!payload) return null
  try {
    const cats = Array.isArray(incCats) ? incCats.filter(Boolean) : []
    const catFilter = cats.length
      ? { category: { in: cats } }
      : { category: scope === 'events' ? { equals: 'events' } : { not_equals: 'events' } }
    const where = { and: [PUBLISHED, catFilter] }
    const r = await payload.find({ collection: 'du-notices', where, sort: ['-postedOn'], limit: 0, pagination: false, depth: 1 })
    return r.docs.length ? r.docs.map(toItem) : null
  } catch (err) {
    console.warn('[du] notice list unavailable:', err)
    return null
  }
}

/** Attach live notices to the page's duNotices (home tabs) and duNoticeList (/news, /events) blocks. */
export async function withDuNoticeFeeds<T extends { layout?: any[] }>(page: T): Promise<T> {
  const layout = Array.isArray(page?.layout) ? page.layout : []
  const wantsHome = layout.some((b: any) => b?.blockType === 'duNotices')
  const listBlocks = layout.filter((b: any) => b?.blockType === 'duNoticeList')
  if (!wantsHome && !listBlocks.length) return page

  const listCache = new Map<string, Promise<FeedItem[] | null>>()
  const fetchForBlock = (b: any) => {
    const scope: 'notices' | 'events' = b?.scope === 'events' ? 'events' : 'notices'
    const cats = Array.isArray(b?.incCats) ? [...b.incCats].map(String).filter(Boolean).sort() : []
    const key = `${scope}:${cats.join(',')}`
    if (!listCache.has(key)) listCache.set(key, getNoticeList(scope, cats))
    return listCache.get(key)!
  }

  const [feed, ...blockLists] = await Promise.all([
    wantsHome ? getHomeNoticeFeed() : null,
    ...listBlocks.map((b: any) => fetchForBlock(b)),
  ])
  let listIdx = 0
  return {
    ...page,
    layout: layout.map((b: any) => {
      if (b?.blockType === 'duNotices') return feed ? { ...b, feed } : b
      if (b?.blockType === 'duNoticeList') return { ...b, list: blockLists[listIdx++] || [] }
      return b
    }),
  }
}
