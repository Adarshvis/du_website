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

export type XPostEmbed = {
  handle: string
  url: string
  text: string
  author: string
  date: string
}

const FALLBACK_X_POSTS: Record<string, XPostEmbed> = {
  univofdelhi: {
    handle: 'univofdelhi',
    url: 'https://x.com/UnivofDelhi/status/2125225001850999162',
    text: 'University of Delhi’s Delhi School of Economics and the Institute of Economic Growth signed an MoU with the London School of Economics and Political Science in the presence of our Chancellor, the Hon’ble Vice President of India.',
    author: 'University of Delhi (@UnivofDelhi)',
    date: 'November 24, 2026',
  },
  cyberdost: {
    handle: 'cyberdost',
    url: 'https://x.com/Cyberdost/status/2130671310296752564',
    text: 'Contest Alert! Win exciting prizes by taking the Pledge, joining the creative Reel contest, testing your knowledge with the Quiz, or participating in the Poll.',
    author: 'CyberDost I4C (@Cyberdost)',
    date: 'December 9, 2026',
  },
}

export function extractXHandle(rawUrl: unknown, fallbackTitle?: string): string | null {
  const safe = isAllowedXUrl(rawUrl)
  if (safe) {
    try {
      const seg = new URL(safe).pathname.split('/').filter(Boolean)[0]
      if (seg) return seg.toLowerCase()
    } catch {}
  }
  if (fallbackTitle) {
    const m = fallbackTitle.match(/(UnivofDelhi|CyberDost)/i)
    if (m) return m[1].toLowerCase()
  }
  return null
}

/**
 * Parses live official X/Twitter blockquote embeds from du.ac.in homepage,
 * falling back cleanly to the curated latest status embeds when offline/timed out.
 */
export async function fetchOfficialDuXPosts(): Promise<Record<string, XPostEmbed>> {
  const result: Record<string, XPostEmbed> = { ...FALLBACK_X_POSTS }
  try {
    const res = await fetch('https://www.du.ac.in/', {
      signal: AbortSignal.timeout(3000),
      next: { revalidate: 1800 },
    } as RequestInit & { next?: { revalidate: number } })
    if (!res.ok) return result
    const html = await res.text()
    const $ = cheerio.load(html)
    $('blockquote.twitter-tweet').each((_, el) => {
      const statusA = $(el)
        .find('a[href*="/status/"]')
        .filter((__, a) => isAllowedXUrl($(a).attr('href')) !== null)
        .first()
      const href = statusA.attr('href')
      const safe = href ? isAllowedXUrl(href) : null
      if (!safe) return
      const handle = extractXHandle(safe)
      if (!handle) return
      const text = $(el).find('p').first().text().replace(/\s+/g, ' ').trim()
      const date = statusA.text().replace(/\s+/g, ' ').trim()
      const fullText = $(el).text().replace(/\s+/g, ' ').trim()
      const authorMatch = fullText.match(/—\s*([^()]+?\(@[A-Za-z0-9_]+\))/)
      result[handle] = {
        handle,
        url: safe,
        text: text || FALLBACK_X_POSTS[handle]?.text || '',
        author: authorMatch?.[1]?.trim() || FALLBACK_X_POSTS[handle]?.author || `@${handle}`,
        date: date || FALLBACK_X_POSTS[handle]?.date || '',
      }
    })
  } catch {
    return result
  }
  return result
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
