/**
 * Template 5 (du) rendering helpers. Output matches /public/du-assets/css/du.css.
 */
import React from 'react'
import Link from 'next/link'
import { cleanHref, isExternalHref } from '@/lib/url'

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Any = any

export const cx = (...a: (string | false | null | undefined | 0)[]) => a.filter(Boolean).join(' ')
export const str = (v: unknown): string => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '')
export const arr = <T = Any,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : [])
export const isExternalUrl = (u?: string | null) => isExternalHref(cleanHref(u))

import { Icon } from './DuIcons'

export const ASSET = '/du-assets'

/** Populated upload doc → src/alt, or null. */
export function img(m: unknown): { src: string; alt: string } | null {
  if (!m || typeof m !== 'object') return null
  const d = m as Any
  const src = str(d.url) || str(d.sizes?.card?.url) || str(d.sizes?.hero?.url)
  if (!src) return null
  return { src, alt: str(d.alt) }
}

type DuImgProps = { media: unknown; alt?: string; className?: string; loading?: 'lazy' | 'eager'; sizes?: string }

/** <img> for a du-media upload (plus a neutral placeholder tint when unset). */
export function Img({ media, alt, className, loading = 'lazy' }: DuImgProps) {
  const i = img(media)
  if (!i) return <img className={className} alt={alt ?? ''} loading={loading} src={`${ASSET}/images/placeholder.svg`} />
  return <img className={className} src={i.src} alt={alt ?? i.alt} loading={loading} />
}

/** A link that uses next/link for internal paths and <a> for external/mailto/tel. */
export function A({ href, newTab, className, children, ...rest }: { href?: string | null; newTab?: boolean; className?: string; children: React.ReactNode } & Record<string, unknown>) {
  const url = cleanHref(href) || '#'
  const external = isExternalHref(url)
  const props: Any = { className, ...rest }
  if (newTab || external) {
    return (
      <a href={url} className={className} {...(newTab || external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
        {children}
      </a>
    )
  }
  return (
    <Link href={url} {...props}>
      {children}
    </Link>
  )
}

export type LinkVal = { label?: string; url?: string; newTab?: boolean } | null | undefined
export const hasLink = (l: LinkVal) => Boolean(l && str(l.url) && str(l.label))

/** `<section class="section[ section--tint]">` wrapper used by home blocks. */
export function Section({ sec, className, children }: { sec?: Any; className?: string; children: React.ReactNode }) {
  const tint = sec?.band === 'tint'
  const anchor = str(sec?.anchor)
  return (
    <section className={cx('section', tint && 'section--tint', className)} id={anchor || undefined}>
      <div className="wrap">{children}</div>
    </section>
  )
}

/** Optional `.section__head` (optional eyebrow + h2 + optional subtitle + right-aligned link/button). */
export function Head({ head, id, eyebrow }: { head?: Any; id?: string; eyebrow?: string }) {
  const title = str(head?.title)
  const sub = str(head?.subtitle)
  const eyebrowText = str(head?.eyebrow) || str(eyebrow)
  if (!title && !hasLink(head?.link)) return null
  const useTextlink = head?.linkStyle === 'textlink'
  const titleEl = title ? (
    <h2 id={id}>
      {title}
      {str(head?.highlight) ? <span className="h-hi"> {str(head.highlight)}</span> : null}
    </h2>
  ) : (
    <span />
  )
  return (
    <div className="section__head">
      {sub || eyebrowText ? (
        <div className="section__head-main">
          {eyebrowText ? <span className="section-eyebrow">{eyebrowText}</span> : null}
          {titleEl}
          {sub ? <p className="section__sub">{sub}</p> : null}
        </div>
      ) : (
        titleEl
      )}
      {hasLink(head?.link) ? (
        <A href={head.link.url} newTab={head.link.newTab} className={useTextlink ? 'textlink' : 'btn btn--outline'}>
          {head.link.label}
          <Icon name="arrow-right" size={16} />
        </A>
      ) : null}
    </div>
  )
}
