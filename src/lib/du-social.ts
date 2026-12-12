import * as cheerio from 'cheerio'

export const DU_YOUTUBE_CHANNEL_ID = 'UCd3Ndd2-x9FX3kAmyanA_LA'

const FB_HOSTS = ['facebook.com', 'www.facebook.com', 'm.facebook.com']
const X_HOSTS = ['x.com', 'www.x.com', 'twitter.com', 'www.twitter.com']
const YT_HOSTS = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be']

export function isAllowedSocialUrl(raw: unknown, allowedHosts: string[]): string | null {
  if (typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (!trimmed) return null
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== 'https:') return null
    const host = parsed.hostname.toLowerCase()
    if (!allowedHosts.includes(host)) return null
    return parsed.toString()
  } catch {
    return null
  }
}

export function isAllowedFacebookUrl(raw: unknown): string | null {
  return isAllowedSocialUrl(raw, FB_HOSTS)
}

export function isAllowedXUrl(raw: unknown): string | null {
  return isAllowedSocialUrl(raw, X_HOSTS)
}

export function extractXStatusUrl(urls: unknown[]): string | null {
  for (const raw of urls) {
    const safe = isAllowedXUrl(raw)
    if (safe && /\/status\/\d+/.test(safe)) return safe
  }
  return null
}

export function extractYouTubeChannelId(rawUrl: unknown): string {
  const safe = isAllowedSocialUrl(rawUrl, YT_HOSTS)
  if (safe) {
    const m = safe.match(/\/channel\/(UC[a-zA-Z0-9_-]{18,30})/)
    if (m) return m[1]
  }
  return DU_YOUTUBE_CHANNEL_ID
}

export type SocialLinkItem = { label: string; url: string }

export function parseYouTubeAtomFeed(xml: string, limit = 4): SocialLinkItem[] {
  const $ = cheerio.load(xml, { xmlMode: true })
  const items: SocialLinkItem[] = []
  $('entry').each((_, el) => {
    if (items.length >= limit) return false
    const label = $(el).children('title').first().text().replace(/\s+/g, ' ').trim()
    const href = $(el).children('link[rel="alternate"]').attr('href') || $(el).children('link').attr('href')
    const safeUrl = isAllowedSocialUrl(href, YT_HOSTS)
    if (label && safeUrl) items.push({ label, url: safeUrl })
  })
  return items
}

/**
 * Fetches latest public uploads from YouTube's official Atom/RSS feed.
 * Strictly validates channel ID and resulting URLs; returns [] on any error/timeout.
 */
export async function fetchLatestYouTubeVideos(channelIdOrUrl?: unknown, limit = 4): Promise<SocialLinkItem[]> {
  const channelId = extractYouTubeChannelId(channelIdOrUrl)
  if (!/^UC[a-zA-Z0-9_-]{18,30}$/.test(channelId)) return []

  try {
    const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`
    const res = await fetch(feedUrl, {
      signal: AbortSignal.timeout(3000),
      next: { revalidate: 1800 },
    } as RequestInit & { next?: { revalidate: number } })
    if (!res.ok) return []

    return parseYouTubeAtomFeed(await res.text(), limit)
  } catch {
    return []
  }
}
