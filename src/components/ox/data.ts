/**
 * Normalises News / Events collection docs into the shapes the Template 2 list blocks render
 * (cards, news rows, event rows, carousel slides, search results).
 */
import { fmtLongDate, isoDay, readingMinutes, splitList, str, type Any, type BadgeItem } from './lib'

export type OxListItem = {
  id?: string | number
  title: string
  url: string
  newTab?: boolean
  text?: string
  image?: Any
  badges?: BadgeItem[]
  tags?: { label: string; url?: string }[]
  meta?: { icon: string; text: string; datetime?: string; url?: string }[]
  kicker?: string
  date?: string
  day?: string
  month?: string
  facets?: Record<string, string[]>
}

export const newsUrl = (n: Any) => (n?.externalUrl ? String(n.externalUrl) : `/news/${n?.slug}`)

export function newsBadges(n: Any): BadgeItem[] {
  const out: BadgeItem[] = []
  if (n?.publishedAt) out.push({ label: 'Published', date: n.publishedAt })
  const rt = str(n?.ox?.readingTime)
  const mins = rt ? 0 : readingMinutes(n?.content)
  if (rt) out.push({ label: 'Reading time', value: rt })
  else if (mins) out.push({ label: 'Reading time', value: `${mins} minute${mins === 1 ? '' : 's'}` })
  return out
}

/** Template 2 tags (`ox.tags`, linkable) — falls back to the comma-separated category / tags. */
export function newsTagItems(n: Any): { label: string; url?: string }[] {
  const ox = Array.isArray(n?.ox?.tags) ? n.ox.tags.filter((t: Any) => t?.label) : []
  if (ox.length) return ox.map((t: Any) => ({ label: str(t.label), url: str(t.url) || undefined }))
  return Array.from(new Set([...splitList(n?.category), ...splitList(n?.tags)])).map((label) => ({ label }))
}
export function newsTags(n: Any): string[] {
  return Array.from(new Set([...newsTagItems(n).map((t) => t.label), ...splitList(n?.category)]))
}

/** ox.image (Template 2 media) → listing image → featured image. */
export const newsImage = (n: Any) =>
  [n?.ox?.image, n?.listingImage, n?.featuredImage].find((m) => m && typeof m === 'object' && m.url) || null

export function fromNews(n: Any): OxListItem {
  const cats = splitList(n?.category)
  const tags = newsTags(n)
  return {
    id: n?.id,
    title: str(n?.title),
    url: newsUrl(n),
    newTab: Boolean(n?.externalUrl),
    text: str(n?.excerpt),
    image: newsImage(n),
    badges: newsBadges(n),
    tags: newsTagItems(n).map((t) => ({ label: t.label })),
    date: str(n?.publishedAt),
    facets: { tag: tags, topic: tags, category: cats, type: cats },
  }
}

const MONTH = (d: Date) => d.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' })

export function eventWhen(e: Any) {
  const start = e?.startDate
  const end = e?.endDate
  let text = fmtLongDate(start)
  if (end && isoDay(end) !== isoDay(start)) text += ` – ${fmtLongDate(end)}`
  if (e?.timeString) text += `, ${e.timeString}`
  return text
}

/** Template 2 event tags (`ox.tags`) — falls back to the category. */
export function eventTagItems(e: Any): { label: string; url?: string }[] {
  const ox = Array.isArray(e?.ox?.tags) ? e.ox.tags.filter((t: Any) => t?.label) : []
  if (ox.length) return ox.map((t: Any) => ({ label: str(t.label), url: str(t.url) || undefined }))
  return e?.category ? [{ label: str(e.category) }] : []
}

export function fromEvent(e: Any): OxListItem {
  const d = e?.startDate ? new Date(e.startDate) : null
  const cat = str(e?.category)
  const meta: OxListItem['meta'] = []
  if (d) meta.push({ icon: 'calendar', text: eventWhen(e), datetime: isoDay(e.startDate) })
  if (e?.location) meta.push({ icon: 'map-pin', text: str(e.location) })
  const tagLabels = eventTagItems(e).map((t) => t.label)
  return {
    id: e?.id,
    title: str(e?.title),
    url: `/events/${e?.slug}`,
    text: str(e?.description),
    image: e?.ox?.image && typeof e.ox.image === 'object' && e.ox.image.url ? e.ox.image : undefined,
    tags: tagLabels.map((label) => ({ label })),
    meta,
    date: str(e?.startDate),
    day: d ? String(d.getUTCDate()).padStart(2, '0') : '',
    month: d ? MONTH(d) : '',
    badges: d ? [{ label: 'Date', date: e.startDate }, ...(e?.timeString ? [{ label: 'Time', value: str(e.timeString) }] : [])] : [],
    facets: { type: [cat, ...tagLabels].filter(Boolean), category: cat ? [cat] : [], tag: tagLabels },
  }
}

/** Case-insensitive category / tag match ("" = everything). */
export const matchesCategory = (item: OxListItem, category: unknown) => {
  const c = str(category).trim().toLowerCase()
  if (!c) return true
  return Object.values(item.facets || {})
    .flat()
    .some((x) => x.toLowerCase() === c)
}
