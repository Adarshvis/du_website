/** Template 3 icons: inline SVG paths (24×24 viewBox) + Lucide support. */
import React from 'react'
import { LucideIcon } from '../LucideIcon'
import { isLucideIcon } from '@/lib/lucideIcons'

export const UB_STROKE: Record<string, string> = {
  'chev-r': 'M9 5l7 7-7 7',
  'chev-l': 'M15 5l-7 7 7 7',
  'chev-d': 'M5 9l7 7 7-7',
  search: 'M10.5 4a6.5 6.5 0 104.6 11.1L20 20M15.1 15.1A6.5 6.5 0 0010.5 4',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6L6 18',
  plus: 'M12 6v12M6 12h12',
  minus: 'M6 12h12',
  pause: 'M9 6v12M15 6v12',
  play: 'M8 5l11 7-11 7z',
  ext: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5',
  share: 'M18 8a3 3 0 10-2.8-4M6 15a3 3 0 100-6 3 3 0 000 6zm12 6a3 3 0 100-6 3 3 0 000 6zM8.6 10.6l6.8-3.9M8.6 13.4l6.8 3.9',
  print: 'M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z',
  doc: 'M7 3h7l5 5v13H7zM14 3v5h5',
  // icon-grid illustrations
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
  book: 'M4 5a2 2 0 012-2h5v17H6a2 2 0 00-2 2zM20 5a2 2 0 00-2-2h-5v17h5a2 2 0 012 2z',
  globe: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z',
  people: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.5a3.5 3.5 0 010 6.5M18 14c1.8.8 3 2.6 3 6',
  flask: 'M9 3h6M10 3v6l-5.5 9.5A1.7 1.7 0 006 21h12a1.7 1.7 0 001.5-2.5L14 9V3M7.5 15h9',
  trophy: 'M8 4h8v5a4 4 0 01-8 0zM8 6H4v2a3 3 0 003 3M16 6h4v2a3 3 0 01-3 3M12 13v4M8 21h8M9 17h6v4H9z',
  building: 'M3 21h18M5 21V9l7-5 7 5v12M9 21v-5h6v5M9 11h.01M15 11h.01',
  heart: 'M12 20s-7-4.4-9-8.6C1.6 8.3 3.5 5 6.7 5c2 0 3.3 1.1 4.3 2.5C12 6.1 13.3 5 15.3 5c3.2 0 5.1 3.3 3.7 6.4C19 15.6 12 20 12 20z',
  chat: 'M4 5h16v11H9l-5 4z',
  cap: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6',
  map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z',
}

/** Filled brand glyphs for the footer social row (simple original shapes, 24×24). */
export const UB_FILLED: Record<string, string> = {
  facebook: 'M13.5 21v-7.5H16l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.8 1.3-3.8 3.8v2.4H8v3h2.5V21z',
  instagram:
    'M12 7.3a4.7 4.7 0 100 9.4 4.7 4.7 0 000-9.4zm0 7.7a3 3 0 110-6 3 3 0 010 6zM17 6a1 1 0 100 2 1 1 0 000-2zM8 3h8a5 5 0 015 5v8a5 5 0 01-5 5H8a5 5 0 01-5-5V8a5 5 0 015-5zm0 1.7A3.3 3.3 0 004.7 8v8A3.3 3.3 0 008 19.3h8a3.3 3.3 0 003.3-3.3V8A3.3 3.3 0 0016 4.7z',
  linkedin: 'M5 9h3v11H5zM6.5 4a1.7 1.7 0 110 3.4 1.7 1.7 0 010-3.4zM10 9h2.9v1.5c.4-.8 1.5-1.7 3.1-1.7 3.2 0 3.8 2.1 3.8 4.9V20h-3v-5.5c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V20H10z',
  tiktok: 'M15 3c.3 2.2 1.6 3.7 3.8 3.9v3c-1.4 0-2.6-.4-3.8-1.2v5.8a5.5 5.5 0 11-5.5-5.5c.3 0 .6 0 .9.1v3.1a2.5 2.5 0 102 2.4V3z',
  x: 'M4 4h4.5l4 5.6L17.3 4H20l-6.2 7.2L20.5 20H16l-4.3-6-5.2 6H4l6.4-7.4z',
  youtube: 'M21.6 7.2a2.6 2.6 0 00-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 002.4 7.2 27 27 0 002 12a27 27 0 00.4 4.8 2.6 2.6 0 001.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 001.8-1.8A27 27 0 0022 12a27 27 0 00-.4-4.8zM10 15V9l5.2 3z',
}

export function UbIcon({ name, className, title }: { name?: string | null; className?: string; title?: string }) {
  if (!name) return null
  const cls = className ? `ub-i ${className}` : 'ub-i'
  if (isLucideIcon(name)) {
    return <LucideIcon name={name} className={cls} strokeWidth={2} title={title} />
  }
  const filled = UB_FILLED[name]
  const d = filled || UB_STROKE[name]
  if (!d) return null
  return (
    <svg
      className={cls}
      viewBox="0 0 24 24"
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      focusable="false"
      {...(filled ? { fill: 'currentColor' } : { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' })}
    >
      {title && <title>{title}</title>}
      <path d={d} />
    </svg>
  )
}

/** Placeholder logo mark (original artwork): a shield with a monogram band. */
export function UbMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 48" aria-hidden="true" focusable="false">
      <path d="M8 4h48v20c0 11-10 18-24 22C18 42 8 35 8 24z" fill="none" stroke="currentColor" strokeWidth="4" />
      <path d="M20 14v12a12 12 0 0024 0V14" fill="none" stroke="currentColor" strokeWidth="5" />
    </svg>
  )
}
