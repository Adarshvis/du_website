import { NextResponse } from 'next/server'
import { checkRateLimit, clientIpFromRequest } from '@/lib/adminTwoFactor'

const MAX_ITEMS = 120
const MAX_LEN = 2000
const CHUNK_CHAR_LIMIT = 2000
const CACHE_LIMIT = 6000
const ALLOWED_TARGETS = new Set(['hi'])

const CACHE = new Map<string, string>()

function cacheSet(key: string, val: string) {
  if (CACHE.size >= CACHE_LIMIT) {
    const first = CACHE.keys().next().value
    if (first !== undefined) CACHE.delete(first)
  }
  CACHE.set(key, val)
}

const needsTranslation = (s: string) =>
  typeof s === 'string' &&
  s.length > 0 &&
  s.length <= MAX_LEN &&
  /[A-Za-z]/.test(s) &&
  !/^https?:\/\/\S+$/i.test(s) &&
  !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)

async function translateSingle(text: string, target: string): Promise<string> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${target}&dt=t&q=${encodeURIComponent(text)}`
  const res = await fetch(url, { signal: AbortSignal.timeout(6000) })
  if (!res.ok) return text
  const data = (await res.json()) as any
  const translated = Array.isArray(data?.[0]) ? data[0].map((seg: any) => seg?.[0] || '').join('') : ''
  return translated || text
}

async function translateChunk(items: string[], target: string): Promise<string[]> {
  if (items.length === 1) return [await translateSingle(items[0], target)]

  // Encode boundaries with unique §0§, §1§ markers so Google Translate translates the batch in 1 request.
  const joined = items.map((t, i) => (i === 0 ? t : `\n§${i - 1}§\n${t}`)).join('')
  const raw = await translateSingle(joined, target)
  const parts = raw.split(/\s*§\s*\d+\s*§\s*/)
  if (parts.length === items.length) {
    return parts.map((p, i) => p.trim() || items[i])
  }

  // Fallback: parallel per-item translation if a chunk altered marker count.
  const out = new Array<string>(items.length)
  let idx = 0
  const workers = Array.from({ length: Math.min(6, items.length) }, async () => {
    while (idx < items.length) {
      const cur = idx++
      try {
        out[cur] = await translateSingle(items[cur], target)
      } catch {
        out[cur] = items[cur]
      }
    }
  })
  await Promise.all(workers)
  return out
}

export async function POST(req: Request) {
  // Public endpoint backed by Google's free translate API: cap calls per IP so a script can't get us blocked.
  const rate = checkRateLimit(`translate:ip:${clientIpFromRequest(req)}`, 60, 60 * 1000)
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many translation requests. Retry in ${rate.retryAfterSec}s.` },
      { status: 429, headers: { 'Retry-After': String(rate.retryAfterSec) } },
    )
  }

  let body: any
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const target = typeof body?.target === 'string' && ALLOWED_TARGETS.has(body.target) ? body.target : 'hi'
  const rawTexts = Array.isArray(body?.texts) ? body.texts : []
  const texts = rawTexts.slice(0, MAX_ITEMS).map((t: unknown) => (typeof t === 'string' ? t : ''))

  const results: string[] = texts.slice()
  const missing: { idx: number; text: string }[] = []

  texts.forEach((text: string, idx: number) => {
    if (!needsTranslation(text)) return
    const key = `${target}:${text}`
    const hit = CACHE.get(key)
    if (hit !== undefined) {
      results[idx] = hit
    } else {
      missing.push({ idx, text })
    }
  })

  // Group missing items into bounded character-limit chunks
  const chunks: { idx: number; text: string }[][] = []
  let curChunk: { idx: number; text: string }[] = []
  let curLen = 0
  for (const item of missing) {
    if (curChunk.length > 0 && (curLen + item.text.length > CHUNK_CHAR_LIMIT || curChunk.length >= 25)) {
      chunks.push(curChunk)
      curChunk = []
      curLen = 0
    }
    curChunk.push(item)
    curLen += item.text.length + 8
  }
  if (curChunk.length) chunks.push(curChunk)

  await Promise.all(
    chunks.map(async (chunk) => {
      try {
        const translated = await translateChunk(
          chunk.map((c) => c.text),
          target,
        )
        chunk.forEach((item, i) => {
          const val = translated[i] || item.text
          results[item.idx] = val
          cacheSet(`${target}:${item.text}`, val)
        })
      } catch {
        // Keep English fallback on transient network outage
      }
    }),
  )

  return NextResponse.json({ translations: results })
}
