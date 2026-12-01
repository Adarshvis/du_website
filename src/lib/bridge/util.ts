/* eslint-disable @typescript-eslint/no-explicit-any */
import crypto from 'crypto'
import type { Link, Tag } from './types'
import { cleanHref } from '../url'

export { cleanHref }

/** Trimmed string ('' for anything else). */
export const s = (v: unknown): string => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '')
export const a = <T = any,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : [])
/** A populated upload doc (unpopulated ids are useless across templates). */
export const m = (v: unknown): any => (v && typeof v === 'object' && (v as any).url ? v : undefined)
export const link = (label: unknown, url: unknown, newTab?: unknown): Link | undefined => {
  const href = cleanHref(url)
  return href ? { label: s(label) || href, url: href, newTab: Boolean(newTab) } : undefined
}
/** A button: needs both a label and a URL (no URL-as-label fallback). */
export const button = (label: unknown, url: unknown, newTab?: unknown): Link | undefined => (s(label) ? link(label, url, newTab) : undefined)
/** "www.example.com/…" (no scheme) would be a relative link: make it absolute. */
export const absUrl = (v: unknown): string => {
  const u = s(v)
  return /^www\./i.test(u) ? `https://${u}` : u
}
/** label/url/newTab rows (also accepts isExternal) → links, rows without a URL dropped. */
export const links = (v: unknown): Link[] =>
  a(v)
    .map((l: any) => link(l?.label, l?.url, l?.newTab ?? l?.isExternal))
    .filter(Boolean) as Link[]
export const defined = <T,>(x: (T | undefined | null | false | '' | 0)[]): T[] => x.filter(Boolean) as T[]

/** label (+ url) rows → tags (rows without a label dropped). */
export const tags = (v: unknown): Tag[] =>
  a(v)
    .map((t: any) => ({ label: s(t?.label) || s(t?.text), url: s(t?.url) || undefined }))
    .filter((t) => t.label)
/** Tags whose URL is set, as links. */
export const tagLinks = (t?: Tag[]): Link[] => (t || []).filter((x) => x.url).map((x) => ({ label: x.label, url: x.url }))

/** A statistic as displayed: prefix + value + suffix. */
export const statValue = (x: { value: string; prefix?: string; suffix?: string }) => `${x.prefix || ''}${x.value}${x.suffix || ''}`

/** Small label + text in one line, for targets without a kicker slot. */
export const withKicker = (kicker?: string, text?: string): string | undefined => (kicker ? (text ? `${kicker} — ${text}` : kicker) : text)

const dateText = (v: unknown) => {
  const d = s(v) ? new Date(s(v)) : null
  return d && !isNaN(d.getTime()) ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : ''
}
/** Badge rows (label / value / date) → "Label: value" lines. */
export const badgeLines = (v: unknown): string[] =>
  a(v)
    .map((b: any) => {
      const value = s(b?.value) || dateText(b?.date)
      return value ? (s(b?.label) ? `${s(b.label)}: ${value}` : value) : ''
    })
    .filter(Boolean)
/** "Label: value" lines → badge rows (the label is the screen-reader <dt>). */
export const badgeRows = (lines?: string[]) =>
  (lines || []).map((t) => {
    const m = t.match(/^([^:]{1,40}):\s+(.+)$/)
    return { id: id(), label: m ? m[1] : undefined, value: m ? m[2] : t }
  })
/** Meta rows (icon + text [+ url]) → text lines. */
export const metaLines = (v: unknown): string[] => a(v).map((r: any) => s(r?.text)).filter(Boolean)

/** Links without duplicates (same URL + label), rows without a URL dropped. */
export const uniqueLinks = (ls: (Link | undefined)[]): Link[] => {
  const seen = new Set<string>()
  return ls.filter((l): l is Link => {
    if (!l?.url) return false
    const k = `${l.url}\u0000${l.label || ''}`
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}

/** Cryptographically unique 24-character hexadecimal IDs for generated blocks / array rows (Payload / Postgres compatible). */
export const id = () => crypto.randomBytes(12).toString('hex')
