'use client'
/**
 * Admin row label for every array field (all 5 templates): shows the row's own name instead of
 * Payload's "Nav 01", "Group 02", "Link 03". It uses the first filled text among the common name
 * fields (label, title, heading, name, …) and adds the item number, e.g. "02 · About DU".
 * Empty rows fall back to "Item 02". Wired up for all arrays by withRowLabels() (src/lib/rowLabels.ts).
 */
import React from 'react'
import { useRowLabel } from '@payloadcms/ui'

const KEYS = ['label', 'title', 'heading', 'buttonLabel', 'name', 'text', 'question', 'caption', 'alt', 'value', 'url', 'href', 'slug', 'panelId']

const firstText = (d: unknown, depth = 0): string => {
  if (!d || typeof d !== 'object' || depth > 2) return ''
  const o = d as Record<string, unknown>
  for (const k of KEYS) {
    const v = o[k]
    if (typeof v === 'string' && v.trim()) return v.trim()
  }
  // one level into groups (e.g. { link: { label } }, { cta: { label } })
  for (const v of Object.values(o)) {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      const t = firstText(v, depth + 1)
      if (t) return t
    }
  }
  return ''
}

export const SmartRowLabel: React.FC = () => {
  const { data, rowNumber } = useRowLabel<Record<string, unknown>>()
  const n = String((rowNumber ?? 0) + 1).padStart(2, '0')
  const text = firstText(data)
  const shown = text.length > 80 ? text.slice(0, 77) + '…' : text
  return <span>{shown ? `${n} · ${shown}` : `Item ${n}`}</span>
}
