import React from 'react'
import Link from 'next/link'
import { RichText as LexicalRichText, LinkJSXConverter } from '@payloadcms/richtext-lexical/react'
import type { JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'

export type Ctx = {
  /** Render a nested `blocks` field (main column, sidebar, columns, ...). */
  renderChildren: (blocks: any[] | undefined, wrap?: boolean) => React.ReactNode
  latestNews: any[]
  upcomingEvents: any[]
}

/* ------------------------------------------------------------------ media */
export const mediaUrl = (m: any): string | undefined =>
  m && typeof m === 'object' && typeof m.url === 'string' && m.url ? m.url : undefined

export const mediaAlt = (m: any, fallback = ''): string =>
  (m && typeof m === 'object' && typeof m.alt === 'string' && m.alt) || fallback

/** Safe for use inside CSS url('...'). */
export const cssUrl = (u: string) => `url("${u.replace(/["\\\n<>]/g, '')}")`

/* ------------------------------------------------------------------ links */
const isInternal = (href: string) => href.startsWith('/') && !href.startsWith('//')

export const SmartLink: React.FC<
  { href?: string; newTab?: boolean; className?: string; children: React.ReactNode } & Record<string, any>
> = ({ href, newTab, className, children, ...rest }) => {
  if (!href) return <span className={className}>{children}</span>
  if (isInternal(href) && !newTab) {
    return (
      <Link href={href} className={className} {...rest}>
        {children}
      </Link>
    )
  }
  return (
    <a
      href={href}
      className={className}
      target={newTab ? '_blank' : undefined}
      rel={newTab ? 'noopener noreferrer' : undefined}
      {...rest}
    >
      {children}
    </a>
  )
}

/* ------------------------------------------------------------------ rich text */
const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...LinkJSXConverter({
    internalDocToHref: ({ linkNode }: any) => {
      const doc = linkNode?.fields?.doc?.value
      return doc && typeof doc === 'object' && doc.slug ? '/' + doc.slug : '#'
    },
  }),
})

export const RichText: React.FC<{ data: any }> = ({ data }) =>
  data?.root ? <LexicalRichText data={data} disableContainer converters={converters} /> : null

/* ------------------------------------------------------------------ appearance */
const BG_CLASS: Record<string, string> = {
  white: 'section--white',
  usfgreen: 'section--usfgreen section--dark',
  evergreen: 'section--evergreen section--dark',
  apple: 'section--apple',
  gold: 'section--gold',
  sand: 'section--sand',
  dark: 'section--dark',
  slate: 'section--slate section--dark',
  transparent: 'section--transparent',
}
const BG_HEX: Record<string, string> = {
  white: '#FFFFFF',
  usfgreen: 'var(--color-primary-usfgreen)',
  evergreen: 'var(--color-secondary-evergreen)',
  apple: 'var(--color-accent-apple)',
  gold: 'var(--color-primary-gold)',
  sand: 'var(--color-secondary-sand)',
  dark: '#1B1B1B',
  slate: '#333333',
  transparent: 'transparent',
}
const DARK_BG = new Set(['usfgreen', 'evergreen', 'dark', 'slate'])
const TEXT_HEX: Record<string, string> = {
  white: '#FFFFFF',
  charcoal: '#1B1B1B',
  green: 'var(--color-primary-usfgreen)',
  gold: 'var(--color-primary-gold)',
}
const PATTERN_CLASS: Record<string, string> = {
  'lines-left': 'section--connected-lines-left',
  'lines-right': 'section--connected-lines-right',
  'gradient-left': 'section--gradient-left',
  'gradient-right': 'section--gradient-right',
  borders: 'section--top-desc-solid section--bottom-desc-solid',
  'bull-watermark': 'section--image section--image-contain-bl',
}
const OVERLAY_CLASS: Record<string, string> = {
  dark: 'section--image-overlay',
  'green-tint': 'section--top-desc-tint',
}
const FONT_CLASS: Record<string, string> = {
  sans: 'blk-font-sans',
  serif: 'blk-font-serif',
  condensed: 'blk-font-condensed',
}

/**
 * The single place where a block's "Appearance" fields become className + inline style.
 *  - `section: true`  : the element is a homepage-style `.section`; presets map to the prototype's
 *                       section--* classes (gradients, padding, dark text rules).
 *  - `section: false` : any other element; presets map to plain inline colors.
 *  - `fallback`       : classes used when the admin left the background empty (block's natural look).
 * Custom hex values always win over presets.
 */
export function blockStyle(
  block: any,
  opts: { section?: boolean; fallback?: string; className?: string } = {},
): { className: string; style: React.CSSProperties } {
  const classes: string[] = opts.className ? [opts.className] : []
  const style: React.CSSProperties = {}
  const bg = block?.backgroundColor as string | undefined
  const customBg = block?.backgroundColorCustom as string | undefined

  if (customBg) {
    style.backgroundColor = customBg
  } else if (bg) {
    if (opts.section) classes.push(BG_CLASS[bg] || '')
    else style.backgroundColor = BG_HEX[bg]
  } else if (opts.fallback) {
    classes.push(opts.fallback)
  }

  const textPreset = block?.textColor as string | undefined
  const customText = block?.textColorCustom as string | undefined
  if (customText) {
    style.color = customText
    classes.push('blk-text')
  } else if (textPreset && textPreset !== 'default') {
    style.color = TEXT_HEX[textPreset]
    classes.push('blk-text')
  } else if (!opts.section && !customBg && bg && DARK_BG.has(bg)) {
    style.color = '#FFFFFF'
    classes.push('blk-text')
  }

  const pattern = block?.backgroundPattern as string | undefined
  if (pattern && PATTERN_CLASS[pattern]) classes.push(PATTERN_CLASS[pattern])

  const overlay = block?.backgroundOverlay as string | undefined
  if (overlay && OVERLAY_CLASS[overlay]) classes.push(OVERLAY_CLASS[overlay])

  const bgUrl = mediaUrl(block?.backgroundImage)
  if (bgUrl) {
    const layers: string[] = []
    if (overlay === 'light') layers.push('linear-gradient(rgba(255,255,255,.6),rgba(255,255,255,.6))')
    if (overlay === 'gradient') layers.push('linear-gradient(90deg,rgba(0,0,0,.65),rgba(0,0,0,0))')
    layers.push(cssUrl(bgUrl))
    style.backgroundImage = layers.join(',')
    if (pattern !== 'bull-watermark') {
      style.backgroundSize = 'cover'
      style.backgroundPosition = 'center'
      style.backgroundRepeat = 'no-repeat'
    }
  }

  const font = block?.fontStyle as string | undefined
  if (font && FONT_CLASS[font]) classes.push(FONT_CLASS[font])

  return { className: classes.filter(Boolean).join(' '), style }
}

/** Rules for the classes emitted by blockStyle(). Static CSS, rendered once by BlockRenderer. */
export const BLOCK_CSS = `
.blk-text,.blk-text :is(h1,h2,h3,h4,h5,h6,p,li,span,div,a,blockquote,em,strong,td,th,label):not(.snippetButton):not(.u-btn):not(.button){color:inherit}
.blk-font-condensed :is(h1,h2,h3,h4,h5,h6){font-family:var(--font-family-secondary,"Barlow Condensed",sans-serif)}
.blk-font-sans :is(h1,h2,h3,h4,h5,h6){font-family:var(--font-family-primary,"Open Sans",Arial,sans-serif)}
.blk-font-serif :is(h1,h2,h3,h4,h5,h6){font-family:Georgia,"Times New Roman",serif}
`

/* ------------------------------------------------------------------ tiny shared bits */
export const MORE_ARROW = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" aria-hidden="true">
    <path
      fill="currentColor"
      d="M190.5 66.9l22.2-22.2c9.4-9.4 24.6-9.4 33.9 0L441 239c9.4 9.4 9.4 24.6 0 33.9L246.6 467.3c-9.4 9.4-24.6 9.4-33.9 0l-22.2-22.2c-9.5-9.5-9.3-25 .4-34.3L311.4 296H24c-13.3 0-24-10.7-24-24v-32c0-13.3 10.7-24 24-24h287.4L190.9 101.2c-9.8-9.3-10-24.8-.4-34.3z"
    />
  </svg>
)

/** `Label →` link (.u-more). */
export const MoreLink: React.FC<{ href?: string; newTab?: boolean; children: React.ReactNode; className?: string }> = ({
  href,
  newTab,
  children,
  className = 'u-more',
}) => (
  <SmartLink href={href} newTab={newTab} className={className}>
    {children}&nbsp;
    <span className="u-more_icon u-icon">{MORE_ARROW}</span>
  </SmartLink>
)

export const Svg: React.FC<{ html: string; className?: string }> = ({ html }) => (
  <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: html }} />
)

/** Splits text on newlines into <br/>-separated nodes. */
export const Lines: React.FC<{ text?: string }> = ({ text }) => {
  if (!text) return null
  return (
    <>
      {text.split('\n').map((l, i) => (
        <React.Fragment key={i}>
          {i > 0 && <br />}
          {l}
        </React.Fragment>
      ))}
    </>
  )
}
