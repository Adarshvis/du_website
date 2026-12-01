import React from 'react'
import Link from 'next/link'
import { RichText as LexicalRichText, LinkJSXConverter } from '@payloadcms/richtext-lexical/react'
import type { JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import { renderLexicalParagraph } from '../richtextParagraph'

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

import { cleanHref, isExternalHref } from '@/lib/url'

/** Safe for use inside CSS url('...'). */
export const cssUrl = (u: string) => `url("${u.replace(/["\\\n<>]/g, '')}")`

/* ------------------------------------------------------------------ links */
export const SmartLink: React.FC<
  { href?: string; newTab?: boolean; className?: string; children: React.ReactNode } & Record<string, any>
> = ({ href, newTab, className, children, ...rest }) => {
  const url = cleanHref(href)
  if (!url) return <span className={className}>{children}</span>
  const external = newTab || isExternalHref(url)
  if (!external && url.startsWith('/') && !url.startsWith('//')) {
    return (
      <Link href={url} className={className} {...rest}>
        {children}
      </Link>
    )
  }
  return (
    <a
      href={url}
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
  paragraph: ({ node, nodesToJSX }: any) =>
    renderLexicalParagraph({ node, nodesToJSX, emptyFallback: <p><br /></p> }),
})

export const RichText: React.FC<{ data: any }> = ({ data }) =>
  data?.root ? <LexicalRichText data={data} disableContainer converters={converters} /> : null

/* ------------------------------------------------------------------ contrast math */
const HEX_COLOR = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i
export type Tone = 'dark' | 'light'

/** A validated `#rgb` / `#rrggbb` string (trimmed), or undefined. */
export const validHex = (v: unknown): string | undefined =>
  typeof v === 'string' && HEX_COLOR.test(v.trim()) ? v.trim() : undefined

/** WCAG relative luminance of a hex colour (0 = black, 1 = white); null if not a hex colour. */
export function luminance(hex: string): number | null {
  const h0 = validHex(hex)
  if (!h0) return null
  let h = h0.slice(1)
  if (h.length === 3) h = h.replace(/./g, (c) => c + c)
  const n = parseInt(h, 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast ratio (1-21) between two hex colours; 21 if either is not a hex colour. */
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a)
  const lb = luminance(b)
  if (la === null || lb === null) return 21
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

const CHARCOAL = '#1B1B1B'
/** 'dark' when white text reads better on this background than charcoal text, else 'light'. */
export function toneOf(hex: string | null | undefined): Tone | undefined {
  if (!hex || luminance(hex) === null) return undefined
  return contrastRatio(hex, '#FFFFFF') >= contrastRatio(hex, CHARCOAL) ? 'dark' : 'light'
}

/** Text colours used on a background of each tone (both follow the Site Settings text roles). */
export const ON_DARK = 'var(--color-text-light,#fff)'
export const ON_LIGHT = 'var(--color-text-dark,#1b1b1b)'

/* Original stylesheet values (proto/assets/css/tokens.css), used for contrast decisions. */
const APPLE = '#9CCB3B'
const PRIMARY = '#006747'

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
/** Concrete default colour of each preset, for contrast math (theme overrides are handled in themeContrastCss). */
const PRESET_HEX: Record<string, string> = {
  white: '#FFFFFF',
  usfgreen: '#006747',
  evergreen: '#005432',
  apple: '#9CCB3B',
  gold: '#CFC493',
  sand: '#EDEBD1',
  dark: '#1B1B1B',
  slate: '#333333',
}
/** Presets whose section--* class paints the background in styles.css. The others need an inline colour. */
const SECTION_BG_CLASS = new Set(['white', 'usfgreen', 'evergreen', 'sand'])
/** Section presets that are the prototype's own designs (section--*, incl. section--dark): left untouched. */
const PROTO_SECTION = new Set(['white', 'usfgreen', 'evergreen', 'sand', 'dark', 'slate'])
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
 *  - `contrast`       : 'auto' (default) picks readable text for the chosen background;
 *                       'always' also takes over on light backgrounds (heroes whose text is styled for a photo);
 *                       'off' never does (the content sits over the block's own photo/video).
 * Custom hex values always win over presets.
 *
 * Readability (rules in public/assets/css/theme-contrast.css):
 *  - Every chosen background adds `u-bg` (+ `u-bg-<preset>` / `u-bg-custom`) and the inline var --blk-bg.
 *  - When the tone behind the text is known (preset, custom hex, or photo + dim/gradient/light overlay) the block
 *    gets `u-on-dark` / `u-on-light`, which define --blk-fg / --blk-heading / --blk-link / --blk-accent.
 *  - `u-contrast` makes text, headings and links (incl. link lists, chevron and arrow links) use those vars, at a
 *    specificity that beats the stylesheet and the theme's content-link rule; `u-accent` does the same for
 *    arrows, chevrons, underlines and heading stripes.
 *  - An explicit text colour is exposed as --blk-fg (+ link/heading) with `u-contrast`, so it reaches every element.
 *  - With every Appearance field empty nothing is added, and section presets that are prototype designs
 *    (section--usfgreen/evergreen/sand/white/dark) keep their original stylesheet look.
 */
export function blockStyle(
  block: any,
  opts: { section?: boolean; fallback?: string; className?: string; contrast?: 'auto' | 'always' | 'off' } = {},
): { className: string; style: React.CSSProperties } {
  const classes: string[] = opts.className ? [opts.className] : []
  const has = (c: string) => classes.join(' ').split(/\s+/).includes(c)
  const style: Record<string, string> = {}
  const bg = block?.backgroundColor as string | undefined
  const customBg = validHex(block?.backgroundColorCustom)
  const preset = !customBg && bg && BG_HEX[bg] ? bg : undefined

  /** Concrete colour behind the text, for contrast math. */
  let bgHex: string | undefined
  if (customBg) {
    style.backgroundColor = customBg
    style['--blk-bg'] = customBg
    bgHex = customBg
    classes.push('u-bg', 'u-bg-custom')
  } else if (preset) {
    if (opts.section) {
      classes.push(BG_CLASS[preset] || '')
      // section--gold/apple/dark/slate have no background rule in styles.css
      if (!SECTION_BG_CLASS.has(preset)) style.backgroundColor = BG_HEX[preset]
    } else {
      style.backgroundColor = BG_HEX[preset]
    }
    if (preset !== 'transparent') {
      style['--blk-bg'] = BG_HEX[preset]
      bgHex = PRESET_HEX[preset]
      classes.push('u-bg', `u-bg-${preset}`)
    }
  } else if (opts.fallback) {
    classes.push(opts.fallback)
  }

  const pattern = block?.backgroundPattern as string | undefined
  if (pattern && PATTERN_CLASS[pattern]) classes.push(PATTERN_CLASS[pattern])

  const overlay = block?.backgroundOverlay as string | undefined
  if (overlay && OVERLAY_CLASS[overlay]) classes.push(OVERLAY_CLASS[overlay])

  const bgUrl = mediaUrl(block?.backgroundImage)
  // "Dark dim" outside a homepage section: section--image-overlay only styles a .section__text box there,
  // so dim the photo itself.
  const dim = !opts.section && overlay === 'dark'
  if (bgUrl) {
    const layers: string[] = []
    if (overlay === 'light') layers.push('linear-gradient(rgba(255,255,255,.6),rgba(255,255,255,.6))')
    if (overlay === 'gradient') layers.push('linear-gradient(90deg,rgba(0,0,0,.65),rgba(0,0,0,0))')
    if (dim) layers.push('linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,.55))')
    layers.push(cssUrl(bgUrl))
    style.backgroundImage = layers.join(',')
    if (pattern !== 'bull-watermark') {
      style.backgroundSize = 'cover'
      style.backgroundPosition = 'center'
      style.backgroundRepeat = 'no-repeat'
    }
  }

  /* ---- tone of whatever sits behind the text */
  // homepage `.section--image-overlay`: the text sits in a solid .section__text box painted with --blk-bg
  const boxed = !!opts.section && has('section--image-overlay')
  let tone: Tone | undefined
  let fromPreset = false
  if (bgUrl && !boxed && pattern !== 'bull-watermark') {
    // a photo covers the colour: only an overlay tells us how light it is
    if (overlay === 'light') tone = 'light'
    else if (overlay === 'gradient' || dim) tone = 'dark'
    bgHex = undefined
  } else if (bgHex) {
    tone = toneOf(bgHex)
    fromPreset = !!preset
  }
  const mode = opts.contrast || 'auto'
  // section presets that are prototype designs keep the prototype's own section--dark / light rules
  const keepProto = fromPreset && !!opts.section && PROTO_SECTION.has(preset!)
  if (tone && mode !== 'off' && !keepProto) {
    classes.push(`u-on-${tone}`)
    if (tone === 'dark') {
      classes.push('u-contrast', 'u-accent')
      // homepage sections: also take the prototype's dark-section styling (buttons, cards, stats, ...)
      if (opts.section && !has('section--dark')) classes.push('section--dark')
      if (bgHex && contrastRatio(bgHex, APPLE) < 3) style['--blk-accent'] = 'var(--blk-fg)'
    } else {
      // the stylesheet's text is designed for white: only take over when its greens would be hard to read
      // here, when a dark-section rule set is present, or when the block asks for it
      const weak = !bgHex || contrastRatio(bgHex, PRIMARY) < 3
      if (weak || mode === 'always' || has('section--dark')) {
        classes.push('u-contrast')
        if (weak) {
          style['--blk-link'] = 'var(--blk-fg)'
          style['--blk-heading'] = 'var(--blk-fg)'
        }
      }
      if (!bgHex || contrastRatio(bgHex, APPLE) < 1.5) {
        classes.push('u-accent') // .u-on-light's --blk-accent is the primary green
        if (weak) style['--blk-accent'] = 'var(--blk-fg)'
      }
    }
  }

  /* ---- explicit text colour: reaches headings, links, chevrons and arrow links too */
  const textPreset = block?.textColor as string | undefined
  const text =
    validHex(block?.textColorCustom) || (textPreset && textPreset !== 'default' ? TEXT_HEX[textPreset] : undefined)
  if (text) {
    style.color = text
    style['--blk-fg'] = text
    style['--blk-heading'] = text
    style['--blk-link'] = text
    if (!has('u-contrast')) classes.push('u-contrast')
  }

  const font = block?.fontStyle as string | undefined
  if (font && FONT_CLASS[font]) classes.push(FONT_CLASS[font])

  applyDecoration(block, opts.fallback, classes, style) // decorative lines/tints follow the background

  return { className: classes.filter(Boolean).join(' '), style: style as React.CSSProperties }
}

/* ------------------------------------------------------------------ decoration (theme-patterns.css) */
/** The prototype's decoration classes: connected lines, gradients, top/bottom diagonal borders and tints. */
const DECO_CLASS = /^section--(connected-lines-|gradient-|top-|bottom-)/

/**
 * Appearance → Decoration / Decoration colour (rules in public/assets/css/theme-patterns.css).
 *  - A chosen background is exposed as --section-bg (+ `has-section-bg`); the decoration CSS derives its
 *    line / tint / glow colours from it, so they follow the new colour instead of staying USF green.
 *  - 'auto' (default): when the background was overridden the fallback (and its decoration) is dropped above,
 *    so the fallback's decoration classes are put back to keep the block's built-in look, recoloured.
 *  - 'none': every decoration class is removed and `u-no-decoration` hides any hard-wired one.
 *  - decorationColor: --decoration-color overrides the derived colour of lines, tints and glows.
 * With every field empty nothing is added.
 */
function applyDecoration(block: any, fallback: string | undefined, classes: string[], style: Record<string, string>) {
  const bg = block?.backgroundColor as string | undefined
  const sectionBg = validHex(block?.backgroundColorCustom) || (bg && bg !== 'transparent' ? BG_HEX[bg] : undefined)
  if (sectionBg) {
    style['--section-bg'] = sectionBg
    classes.push('has-section-bg')
  }
  const current = new Set(classes.join(' ').split(/\s+/).filter(Boolean))
  if (block?.decoration === 'none') {
    classes.splice(0, classes.length, ...[...current].filter((c) => !DECO_CLASS.test(c)), 'u-no-decoration')
    return
  }
  if (sectionBg && fallback) {
    for (const c of fallback.split(/\s+/)) if (DECO_CLASS.test(c) && !current.has(c)) classes.push(c)
  }
  const color = validHex(block?.decorationColor)
  if (color) style['--decoration-color'] = color
}

/* ------------------------------------------------------------------ theme roles used as backgrounds */
/**
 * Theme roles that paint section/block backgrounds, with the tone the stylesheet's text colours assume.
 * When Site Settings → Theme sets one to a colour of the opposite tone, themeContrastCss() re-points the text
 * of every surface painted with it (the same var-driven rules as theme-contrast.css, scoped to those surfaces).
 */
const ROLE_SURFACES: { role: string; tone: Tone; scopes: string[] }[] = [
  { role: 'primary', tone: 'dark', scopes: ['.section--usfgreen', '.u-bg-usfgreen'] },
  { role: 'secondary', tone: 'dark', scopes: ['.section--evergreen', '.u-bg-evergreen'] },
  { role: 'accent', tone: 'light', scopes: ['.u-bg-gold'] },
  { role: 'accentAlt', tone: 'light', scopes: ['.u-bg-apple'] },
  { role: 'surface', tone: 'light', scopes: ['.section--sand', '.u-bg-sand'] },
]

/* Keep in sync with public/assets/css/theme-contrast.css. */
const OWN_SURFACE = [
  '.card', '.card__category', '.c-calloutText', 'table', '.dateItem_block', '.at-a-glance', '.widget_calIcon',
  '.calendar-feed__date', '.c-blockquote_icon', '.video-grid-icon', '.snippetLinkGrid_item', '.warning', '.dialog',
  '.u-rotator_navigation', '.snippetRotator_navigation', '.audience-gateway__select', '[class*="button"]',
  '[class*="btn"]', 'button', 'input', 'select', 'textarea',
]
const N = `:where(:not(${OWN_SURFACE.map((s) => `${s},${s} *`).join(',')}))`
const TEXT_TAGS =
  'h1,h2,h3,h4,h5,h6,p,li,dt,dd,blockquote,figcaption,caption,label,small,strong,em,b,i,span,div,abbr,time,cite,q,address'
const HEADINGS =
  'h1,h2,h3,h4,h5,h6,.section__heading,.stylized-header,.snippetHeading,.mainContent_heading,.widget_name,' +
  '.widgetRegion_heading,.secondaryContent_heading,.infoSection_heading,.highlighted-content_heading,.cta_headline,' +
  '.sectionHeading_text,.c-calloutText_heading,.u-jumbotron_heading,.hero_heading'

/** The core theme-contrast.css rule set for an arbitrary scope selector list (used for theme-role flips). */
function scopeRules(scope: string): string {
  const S = `:is(${scope}):not(#_)`
  return [
    `${S}{color:var(--blk-fg)}`,
    `${S} :is(${TEXT_TAGS})${N}{color:inherit}`,
    `${S} :is(.u-on-dark,.u-on-light){color:var(--blk-fg)}`,
    `${S} :is(${HEADINGS})${N}{color:var(--blk-heading)}`,
    `${S} a${N}{color:var(--blk-link)}`,
    `${S} :is(.button--secondary,.button--ghost):not(:hover,:focus,:active){border-color:var(--blk-fg);color:var(--blk-fg)}`,
    `${S} :is(.chevrons-list,.square-arrow-list) a::before{background-color:var(--blk-accent)}`,
    `${S} :is(.u-more_icon,.arrow-link__icon,.cta_icon,.snippetToggle_icon){color:var(--blk-accent)}`,
    `${S} .arrow-link__text{border-bottom-color:var(--blk-accent)}`,
    `${S} .section__heading::before{background:repeating-linear-gradient(-45deg,var(--blk-accent),var(--blk-accent) 1px,transparent 2px,transparent 5px)}`,
  ].join('')
}

/**
 * Text/link rules that depend on the Site Settings theme; rendered by themeCss() in the frontend layout.
 * `color` is the resolved role map (null = "Original"). Returns '' while every role is on "Original".
 */
export function themeContrastCss(color: Record<string, string | null>): string {
  const out: string[] = []
  const primaryLight = toneOf(color.primary) === 'light'
  const secondaryLight = toneOf(color.secondary) === 'light'

  // Fallbacks read by .u-on-light / .u-on-dark when a role would be unreadable in that tone.
  const linkOnLight =
    color.link && contrastRatio(color.link, '#FFFFFF') >= 3
      ? color.link
      : primaryLight
        ? color.secondary && !secondaryLight
          ? color.secondary
          : ON_LIGHT
        : null
  const btnDarkSecText = buttonOnLightSurfaceText(color)
  const btnDarkSecHoverText = buttonOnAccentHoverText(color)

  const rootVars: [string, string | null][] = [
    ['--theme-link-on-light', linkOnLight],
    ['--theme-heading-on-light', secondaryLight ? ON_LIGHT : null],
    ['--theme-accent-on-light', primaryLight ? ON_LIGHT : null],
    ['--theme-accent-on-dark', toneOf(color.accentAlt) === 'dark' ? ON_DARK : null],
    ['--theme-button-dark-section-text', btnDarkSecText],
    ['--theme-button-dark-section-hover-text', btnDarkSecHoverText],
  ]
  const decl = rootVars.filter(([, v]) => v).map(([k, v]) => `${k}:${v}`)
  if (decl.length) out.push(`:root{${decl.join(';')}}`)

  for (const r of ROLE_SURFACES) {
    const c = color[r.role]
    const tone = toneOf(c)
    if (!c || !tone || tone === r.tone) continue
    const fg = tone === 'dark' ? ON_DARK : ON_LIGHT
    const accent = contrastRatio(c, APPLE) >= 3 ? 'var(--color-accent-apple)' : fg
    const scope = r.scopes.join(',')
    out.push(`:is(${scope}){--blk-fg:${fg};--blk-heading:${fg};--blk-link:${fg};--blk-accent:${accent}}`)
    out.push(scopeRules(scope))
  }

  if (primaryLight) {
    // components painted with the primary colour that carry white text of their own
    const S = ':is(.card--usfgreen,.u-btn,a.snippetButton,a.c-button-single,.dateItem_block,.at-a-glance):not(#_)'
    out.push(`${S},${S} :is(.card__link,.card__heading,.card__description,p,span,a,abbr){color:${ON_LIGHT}}`)
  }
  if (toneOf(color.accent) === 'dark') {
    // gold-painted labels/buttons carry evergreen text
    const S = ':is(.audience-gateway__button,.card__category):not(#_)'
    out.push(`${S},${S} *{color:${ON_DARK}}`)
  }

  // Buttons inside dark sections/surfaces or headers must never have invisible white-on-white text
  const darkBtnSel = ':is(.section--dark,.u-on-dark,header,.header--dark,.header--slate)'
  out.push(
    `${darkBtnSel} :is(.button--primary,.button--primary:visited):not(:hover,:focus,:active){background-color:#fff;color:${btnDarkSecText}}`,
  )
  out.push(
    `${darkBtnSel} :is(.button--primary,.button--secondary,.button):is(:hover,:focus,:active){color:${btnDarkSecHoverText}}`,
  )

  return out.join('')
}

/**
 * Text colour for primary buttons on dark surfaces (where the button takes a white/light surface).
 * Guarantees high contrast (>= 4.5:1) against white (#FFFFFF):
 * 1. Theme primary colour if dark enough (preserves brand identity, e.g. DU purple on white).
 * 2. Theme secondary colour if dark enough.
 * 3. Theme button background colour if set and dark enough.
 * 4. Fallback to dark body text (#1b1b1b).
 */
export function buttonOnLightSurfaceText(color: Record<string, string | null>): string {
  if (color.primary && contrastRatio(color.primary, '#FFFFFF') >= 4.5) {
    return color.primary
  }
  if (color.secondary && contrastRatio(color.secondary, '#FFFFFF') >= 4.5) {
    return color.secondary
  }
  if (color.buttonBackground && contrastRatio(color.buttonBackground, '#FFFFFF') >= 4.5) {
    return color.buttonBackground
  }
  return '#1b1b1b'
}

/**
 * Text colour for button hover states on dark sections/headers (where hover background is var(--color-primary-gold) / accent).
 * - If accent colour is dark (tone === 'dark'), text MUST be white (#FFFFFF).
 * - If accent colour is light (tone === 'light'), text MUST be dark (contrast >= 4.5 against accent, fallback #1b1b1b).
 */
export function buttonOnAccentHoverText(color: Record<string, string | null>): string {
  const accent = color.accent || '#CFC493'
  const tone = toneOf(accent)
  if (tone === 'dark') {
    return '#FFFFFF'
  }
  if (color.secondary && contrastRatio(color.secondary, accent) >= 4.5) {
    return color.secondary
  }
  if (color.primary && contrastRatio(color.primary, accent) >= 4.5) {
    return color.primary
  }
  return '#1b1b1b'
}

/**
 * Colour for ordinary content links: the theme's link role, or, when Primary (the stylesheet's link colour)
 * was set to a light colour and no link colour was chosen, a dark fallback so links stay readable on white.
 */
export function contentLinkFor(color: Record<string, string | null>): string | null {
  if (color.link) return color.link
  if (toneOf(color.primary) !== 'light') return null
  return color.secondary && toneOf(color.secondary) === 'dark' ? color.secondary : ON_LIGHT
}

/** Primary-button text colour when the theme changes the button (or primary) background but not its text. */
export function buttonTextFor(color: Record<string, string | null>): string | null {
  if (color.buttonText) return color.buttonText
  const bg = color.buttonBackground || color.primary
  return toneOf(bg) === 'light' ? ON_LIGHT : null
}

/** Rules for the classes emitted by blockStyle(). Static CSS, rendered once by BlockRenderer. */
export const BLOCK_CSS = `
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
