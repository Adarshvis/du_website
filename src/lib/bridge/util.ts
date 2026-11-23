/* eslint-disable @typescript-eslint/no-explicit-any */
import crypto from 'crypto'
import type { Link } from './types'

/** Trimmed string ('' for anything else). */
export const s = (v: unknown): string => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '')
export const a = <T = any,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : [])
/** A populated upload doc (unpopulated ids are useless across templates). */
export const m = (v: unknown): any => (v && typeof v === 'object' && (v as any).url ? v : undefined)
export const link = (label: unknown, url: unknown, newTab?: unknown): Link | undefined =>
  s(url) ? { label: s(label) || s(url), url: s(url), newTab: Boolean(newTab) } : undefined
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

/** Cryptographically unique 24-character hexadecimal IDs for generated blocks / array rows (Payload / Postgres compatible). */
export const id = () => crypto.randomBytes(12).toString('hex')
