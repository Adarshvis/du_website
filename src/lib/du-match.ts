/**
 * Shared search-text normalization and matching helpers for Template 5 (du)
 * site search and directory filters.
 */
import type React from 'react'

export const normSearch = (s: string) =>
  s
    .toLowerCase()
    .replace(/[.()&,/–—-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

export function matchesSearch(haystack: string, rawQuery: string): boolean {
  const q = normSearch(rawQuery)
  if (!q) return true
  const h = normSearch(haystack)
  if (q.split(' ').every((w) => h.includes(w))) return true
  const qc = q.replace(/\s+/g, '')
  return qc.length >= 3 && h.replace(/\s+/g, '').includes(qc)
}

/** Handles submit on live-filtering directory search bars: focuses empty input or dismisses mobile keyboard. */
export function handleDirectorySearchSubmit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault()
  const inp = e.currentTarget.querySelector<HTMLInputElement>('input[type="search"], input')
  if (!inp) return
  if (!inp.value.trim()) inp.focus()
  else inp.blur()
}
