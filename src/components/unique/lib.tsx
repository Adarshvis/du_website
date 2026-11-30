/**
 * Template 4 (proto-ox) rendering helpers. Every helper outputs the exact proto-ox markup
 * (proto-ox/DESIGN.md §5) so blocks stay byte-compatible with the static prototype.
 */
import React from 'react'
import Link from 'next/link'
import { isLucideIcon } from '@/lib/lucideIcons'
import { LucideIcon } from '../LucideIcon'

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Any = any

export const cx = (...a: (string | false | null | undefined | 0)[]) => a.filter(Boolean).join(' ')

export const str = (v: unknown): string => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '')
export const arr = <T = Any,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : [])

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)

export const ASSET = '/unique-assets'
export const ph = (name: string) => `${ASSET}/images/${name}.svg`

/**
 * Template 2 body blocks stored on shared News / Events docs (`ox.layout`) → the identical Template 4
 * block types (the Unique blocks keep the Template 2 field shapes), so they render without the
 * Template 2 code.
 */
export function fromOxBlocks(blocks: unknown): Any[] {
  const fix = (v: Any): Any => {
    if (Array.isArray(v)) return v.map(fix)
    if (!v || typeof v !== 'object') return v
    const out: Any = {}
    for (const [k, x] of Object.entries(v)) out[k] = fix(x)
    if (typeof out.blockType === 'string' && /^ox[A-Z]/.test(out.blockType)) out.blockType = `uq${out.blockType.slice(2)}`
    return out
  }
  return arr(fix(blocks))
}

/* ------------------------------------------------------------------------------------------
 * Icons
 * ---------------------------------------------------------------------------------------- */
export function Icon({ name, className }: { name?: string | null; className?: string }) {
  if (!name) return null
  if (isLucideIcon(name)) {
    return <LucideIcon name={name} className={cx('c-icon', className)} strokeWidth={1.9} />
  }
  return (
    <svg className={cx('c-icon', className)} aria-hidden="true">
      <use href={`#i-${name}`}></use>
    </svg>
  )
}

/* ------------------------------------------------------------------------------------------
 * Media (uq-media uploads; also works for the Template 1 `media` docs used by News)
 * ---------------------------------------------------------------------------------------- */
export const mediaDoc = (m: unknown): Any | null => (m && typeof m === 'object' ? (m as Any) : null)

export const isVideo = (m: unknown): boolean => {
  if (!m) return false
  if (typeof m === 'string') {
    return /\.(mp4|webm|ogg|mov)($|\?)/i.test(m)
  }
  const d = mediaDoc(m)
  if (!d) return false
  const mime = String(d.mimeType || '').toLowerCase()
  if (mime.startsWith('video/')) return true
  const filename = String(d.filename || d.url || '')
  return /\.(mp4|webm|ogg|mov)($|\?)/i.test(filename)
}

type ImgOpts = { alt?: string | null; decorative?: boolean; className?: string; size?: 'thumbnail' | 'card' | 'hero' }

/** <img> attributes for an upload. Same-aspect generated sizes are offered through srcset. */
export function imgAttrs(m: unknown, opts: ImgOpts = {}) {
  if (isVideo(m)) return null // Prevent broken <img> tags for video files
  const d = mediaDoc(m)
  if (!d?.url) return null
  const alt = opts.decorative ? '' : (opts.alt ?? d.alt ?? '')
  const attrs: Record<string, Any> = { src: d.url, alt }
  const w = Number(d.width) || 0
  const h = Number(d.height) || 0
  if (w && h) {
    const ratio = w / h
    const cands = Object.values(d.sizes || {})
      .filter((s: Any) => s?.url && s.width && s.height && Math.abs(s.width / s.height - ratio) / ratio < 0.02)
      .map((s: Any) => `${s.url} ${s.width}w`)
    if (cands.length) {
      attrs.srcSet = [...cands, `${d.url} ${w}w`].join(', ')
      attrs.sizes = opts.size === 'hero' ? '100vw' : opts.size === 'thumbnail' ? '(min-width: 1024px) 25vw, 50vw' : '(min-width: 1024px) 33vw, 100vw'
    }
  }
  if (opts.className) attrs.className = opts.className
  return attrs
}

export function Img(props: { media: unknown; style?: React.CSSProperties } & ImgOpts) {
  const a = imgAttrs(props.media, props)
  if (!a) return null
  if (props.style) a.style = props.style
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  return <img {...a} />
}

export const mediaUrl = (m: unknown): string => {
  if (!m) return ''
  if (typeof m === 'string') return m
  const d = mediaDoc(m)
  return d?.url || ''
}

export const mediaStaticUrl = (m: unknown): string => {
  if (!m) return ''
  if (typeof m === 'string') return m
  const d = mediaDoc(m)
  if (!d) return ''
  if (d.filename) {
    const encoded = encodeURIComponent(d.filename)
    const url = d.url || ''
    if (url.includes('/uq-media/') || url.includes('/media-unique/')) {
      return `/media-unique/${encoded}`
    }
    if (url.includes('/media/')) {
      return `/media/${encoded}`
    }
    return `/media-unique/${encoded}`
  }
  return d.url || ''
}

/* ------------------------------------------------------------------------------------------
 * Links
 * ---------------------------------------------------------------------------------------- */
const isInternal = (href: string) =>
  href.startsWith('/') && !href.startsWith('//') && !/^\/(api|admin|media|media-unique|unique-assets)(\/|$)/.test(href) && !/\.[a-z0-9]{2,5}($|\?)/i.test(href)

export function A({
  href,
  newTab,
  className,
  children,
  ...rest
}: { href?: string | null; newTab?: boolean | null; className?: string; children?: React.ReactNode } & Record<string, Any>) {
  const url = href || '#'
  const target = newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {}
  if (isInternal(url) && !newTab) {
    return (
      <Link href={url} className={className} {...rest}>
        {children}
      </Link>
    )
  }
  return (
    <a href={url} className={className} {...target} {...rest}>
      {children}
    </a>
  )
}

/** `.c-btn` with a trailing icon (proto: label + chevron-right). */
export function Btn({
  href,
  newTab,
  label,
  icon = 'chevron-right',
  variant = 'primary',
  className,
  iconClass,
}: {
  href?: string | null
  newTab?: boolean | null
  label: React.ReactNode
  icon?: string | null
  variant?: string | null
  className?: string
  iconClass?: string
}) {
  return (
    <A className={cx('c-btn', `c-btn--${variant || 'primary'}`, className)} href={href} newTab={newTab}>
      {label} <Icon name={icon} className={iconClass} />
    </A>
  )
}

/** `.c-btn-group` from an uqButtonsArray. */
export function BtnGroup({ buttons, className }: { buttons: unknown; className?: string }) {
  const list = arr(buttons).filter((b: Any) => b?.label && b?.url)
  if (!list.length) return null
  return (
    <div className={cx('c-btn-group', className)}>
      {list.map((b: Any, i) => (
        <Btn key={b.id || i} href={b.url} newTab={b.newTab} label={b.label} icon={b.icon ?? 'chevron-right'} variant={b.style} />
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------------------------------
 * Dates
 * ---------------------------------------------------------------------------------------- */
export const isoDay = (v: unknown) => {
  const d = v ? new Date(String(v)) : null
  return d && !isNaN(+d) ? d.toISOString().slice(0, 10) : ''
}
/** "04 November 2026" (proto badge format). */
export const fmtDate = (v: unknown) => {
  const d = v ? new Date(String(v)) : null
  if (!d || isNaN(+d)) return ''
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' })
}
/** "Thursday 12 November 2026" */
export const fmtLongDate = (v: unknown) => {
  const d = v ? new Date(String(v)) : null
  if (!d || isNaN(+d)) return ''
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}
export const fmtTime = (v: unknown) => {
  const d = v ? new Date(String(v)) : null
  if (!d || isNaN(+d)) return ''
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' })
}

/* ------------------------------------------------------------------------------------------
 * Badge / tags / meta
 * ---------------------------------------------------------------------------------------- */
export type BadgeItem = { label?: string | null; value?: string | null; date?: string | null }

/** `dl.c-badge` — items joined by "|" in CSS; <dt> visually hidden. */
export function Badge({ items, className }: { items: unknown; className?: string }) {
  const list = arr<BadgeItem>(items).filter((b) => b && (b.value || b.date))
  if (!list.length) return null
  return (
    <dl className={cx('c-badge', className)}>
      {list.map((b, i) => {
        const day = isoDay(b.date)
        const text = b.value || fmtDate(b.date)
        return (
          <div key={i}>
            <dt>{b.label || ''}</dt>
            <dd>{day ? <time dateTime={day}>{text}</time> : text}</dd>
          </div>
        )
      })}
    </dl>
  )
}

/** `ul.c-tags > li > .c-tag` (span, or a when url). */
export function Tags({ tags, className, ariaLabel }: { tags: unknown; className?: string; ariaLabel?: string | null }) {
  const list = arr(tags)
    .map((t: Any) => (typeof t === 'string' ? { label: t } : t))
    .filter((t: Any) => t?.label)
  if (!list.length) return null
  return (
    <ul className={cx('c-tags', className)} aria-label={ariaLabel || undefined}>
      {list.map((t: Any, i) => (
        <li key={t.id || i}>
          {t.url ? (
            <A className="c-tag" href={t.url}>
              {t.label}
            </A>
          ) : (
            <span className="c-tag">{t.label}</span>
          )}
        </li>
      ))}
    </ul>
  )
}

/** Content of one meta row: link (prose underline) / <time> / text. */
export function MetaText({ row }: { row: Any }) {
  if (row.label) {
    // proto course cards: <span><span class="u-sr-only">Duration: </span>3 years</span>
    return (
      <span>
        <span className="u-sr-only">{row.label}</span>
        <MetaText row={{ ...row, label: null }} />
      </span>
    )
  }
  if (row.url) {
    return (
      <A className="u-ul--on u-ul" href={row.url}>
        {row.text}
      </A>
    )
  }
  if (row.datetime) return <time dateTime={row.datetime}>{row.text}</time>
  return <>{row.text}</>
}

/** `ul.c-meta` (or any list class, e.g. c-profile__contact) of icon + text rows. */
export function MetaList({ rows, className = 'c-meta', inline }: { rows: unknown; className?: string; inline?: boolean | null }) {
  const list = arr(rows).filter((r: Any) => r?.text)
  if (!list.length) return null
  return (
    <ul className={cx(className, inline && 'c-meta--inline')}>
      {list.map((r: Any, i) => (
        <li key={r.id || i}>
          <Icon name={r.icon} />
          <MetaText row={r} />
        </li>
      ))}
    </ul>
  )
}

/** Split "a, b, c" (News category / tags) into a list. */
export const splitList = (s: unknown) =>
  str(s)
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)

/** Template tokens: "{count} results" → "12 results". */
export const tpl = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m))

/** Lexical → plain text (reading time, excerpts, search). */
export function lexicalText(node: Any): string {
  if (!node) return ''
  if (typeof node.text === 'string') return node.text
  const kids = node.root ? [node.root] : arr(node.children)
  return kids.map(lexicalText).join(' ')
}
export const readingMinutes = (doc: Any) => {
  const words = lexicalText(doc).split(/\s+/).filter(Boolean).length
  return words ? Math.max(1, Math.round(words / 220)) : 0
}

/** Minimal Lexical document with one paragraph per blank-line separated chunk (built-in defaults). */
export const lexicalParas = (text: string) => ({
  root: {
    type: 'root',
    version: 1,
    direction: 'ltr',
    format: '',
    indent: 0,
    children: text
      .split(/\n\s*\n/)
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => ({ type: 'paragraph', version: 1, direction: 'ltr', format: '', indent: 0, children: [{ type: 'text', version: 1, text: t, format: 0, mode: 'normal', style: '', detail: 0 }] })),
  },
})
