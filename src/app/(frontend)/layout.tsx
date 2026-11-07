import React from 'react'
import type { Metadata } from 'next'
import { HeaderNav } from '@/components/HeaderNav'
import { Footer } from '@/components/Footer'
import { AlertBanner } from '@/components/AlertBanner'
import { ScrollAnimator } from '@/components/ScrollAnimator'
import { HEX_RE } from '@/globals/fields'
import { FONTS, THEME_ROLES, resolveColor } from '@/globals/palette'
import { buttonTextFor, contentLinkFor, themeContrastCss } from '@/components/blocks/util'
import {
  getHeaderData,
  getFooterData,
  getAlertsData,
  getSiteSettingsData,
  mediaOf,
} from '@/lib/payload'

const hex = (v?: string | null) => (v && HEX_RE.test(v) ? v : null)
const fontKey = (v: unknown): keyof typeof FONTS => (typeof v === 'string' && v in FONTS ? (v as keyof typeof FONTS) : 'default')

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettingsData()
  const favicon = mediaOf(settings?.favicon)
  const og = mediaOf(settings?.ogImage)
  return {
    title: settings?.siteTitle || undefined,
    description: settings?.metaDescription || undefined,
    keywords: settings?.keywords || undefined,
    icons: favicon?.url ? { icon: favicon.url } : undefined,
    openGraph: og?.url ? { images: [og.url] } : undefined,
  }
}

const GRADIENT_DIR: Record<string, string> = { down: '180deg', right: '90deg', left: '270deg', diagonal: '135deg' }
const dir = (v: unknown, fallback: string) => GRADIENT_DIR[typeof v === 'string' ? v : ''] || GRADIENT_DIR[fallback]

/** Validated hex -> rgba() with the given alpha (0-1). */
function rgba(v: string, a: number) {
  let h = v.slice(1)
  if (h.length === 3) h = h.replace(/./g, (c) => c + c)
  const n = parseInt(h, 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.round(a * 100) / 100})`
}

type Rule = (sel: string, decls: [string, string | null][]) => void

/** Header colors from the Header global. Nothing is emitted while everything is on its default. */
function headerCss(h: any, rule: Rule) {
  if (!h) return

  // Home page: the overlay that sits over the hero (stylesheet default: rgba(0,103,71,.75) -> transparent, top->bottom).
  const style = h.overlayStyle || 'gradient'
  const start = hex(h.overlayColor)
  const end = hex(h.overlayColorEnd)
  const op = typeof h.overlayOpacity === 'number' ? Math.min(100, Math.max(0, h.overlayOpacity)) : 75
  const custom = style !== 'gradient' || start || end || op !== 75 || (h.overlayDirection || 'down') !== 'down'
  if (custom) {
    const a = op / 100
    // No colour picked -> follow the theme's Primary instead of a fixed green.
    const s = start
      ? rgba(start, a)
      : `color-mix(in srgb,var(--color-primary-usfgreen) ${Math.round(a * 100)}%,transparent)`
    const bg =
      style === 'none'
        ? 'none'
        : style === 'solid'
          ? s
          : `linear-gradient(${dir(h.overlayDirection, 'down')},${s},${end ? rgba(end, a) : 'transparent'})`
    rule('.js .header--overlay-inner:before', [
      ['background', bg],
      // the 120% height only exists so the gradient fades past the header; a solid block should end with it
      ['height', style === 'gradient' ? null : '100%'],
    ])
  }

  // Other pages: top bar (solid or gradient) and the desktop menu row.
  const top = hex(h.backgroundColor)
  const topEnd = hex(h.backgroundColorEnd)
  if (h.pageHeaderStyle === 'gradient' && (top || topEnd)) {
    rule('.header--dropdown-white .header__global', [
      [
        'background',
        `linear-gradient(${dir(h.pageGradientDirection, 'right')},${top || 'var(--color-secondary-evergreen)'},${topEnd || 'var(--color-primary-usfgreen)'})`,
      ],
    ])
  } else {
    rule('.header__global', [['background-color', top]])
  }
  rule('.header--dropdown-white .header__nav', [['background-color', hex(h.navBackgroundColor)]])
  rule('.header--dropdown-white .header__nav-link', [['color', hex(h.navTextColor)]])
  rule('.header--overlay .header__nav-link,.header__utilities-link:not(.button)', [['color', hex(h.textColor)]])
}

// CSS overrides built from validated hex values only (empty = stylesheet default).
function themeCss(settings: any, header: any, footer: any) {
  const t = settings?.theme || {}
  const rules: string[] = []
  const rule = (sel: string, decls: [string, string | null][]) => {
    const d = decls
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}:${v}`)
      .join(';')
    if (d) rules.push(`${sel}{${d}}`)
  }
  // Palette values are trusted constants; custom values pass HEX_RE in resolveColor.
  // A role left on "Original" resolves to null and is dropped, so the stylesheet's own colors apply.
  const family = FONTS[fontKey(t.font)].family // null = keep stylesheet fonts (rule() drops nulls)
  const color = Object.fromEntries(THEME_ROLES.map((r) => [r.name, resolveColor(t, r.name)]))
  rule(':root', [
    ...THEME_ROLES.flatMap((r) => r.vars.map((v) => [v, color[r.name]] as [string, string | null])),
    ['--font-family-primary', family],
    ['--font-family-secondary', family],
  ])
  rule('body', [['background-color', color.background], ['font-family', family]])
  // Content links. Same specificity as the stylesheet rules that give links their default colour (`a` on the
  // homepage, `.content a` on interior pages), so every component that colours its own links keeps winning:
  // dark sections, link lists/chevrons, cards, heroes, buttons and blocks with their own Appearance colours.
  // (The old `#content a:not(.button)` beat all of them, e.g. it painted the chevron links of a purple
  // section in the theme link colour.)
  const plain = ':where(:not(.section--dark *,.u-contrast *,[class*="button"],[class*="btn"]))'
  rule(
    [
      `:where(#content) a${plain}`,
      `:where(#content) a${plain}:visited`,
      `.content a${plain}`,
      `.content a${plain}:is(:visited,:hover,:focus,:active)`,
    ].join(','),
    [['color', contentLinkFor(color)]],
  )
  rule('.button--primary', [
    ['background-color', color.buttonBackground],
    ['border-color', color.buttonBackground],
    ['color', buttonTextFor(color)],
  ])
  // Readable text on theme-coloured surfaces (e.g. Primary set to a light colour) + fallbacks for contrast scopes.
  const contrast = themeContrastCss(color)
  if (contrast) rules.push(contrast)
  headerCss(header, rule)
  // Footer colors/map are set as CSS custom properties on <footer> (Footer.tsx + footer-theme.css).
  return rules.join('')
}

export default async function FrontendLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [headerData, footerData, alertsData, settings] = await Promise.all([
    getHeaderData(),
    getFooterData(),
    getAlertsData(),
    getSiteSettingsData(),
  ])
  const css = themeCss(settings, headerData, footerData)
  const fontHref = FONTS[fontKey(settings?.theme?.font)].href

  return (
    <html lang="en" className="js" suppressHydrationWarning>
      <head>
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.remove('no-js');document.documentElement.classList.add('js');`,
          }}
        />
        <link rel="stylesheet" href="/assets/css/fonts.css" />
        {fontHref && <link rel="stylesheet" href={fontHref} />}
        <link rel="stylesheet" href="/assets/css/tokens.css" />
        <link rel="stylesheet" href="/assets/css/base-utilities.css" />
        <link rel="stylesheet" href="/assets/css/ui-components.css" />
        <link rel="stylesheet" href="/assets/css/styles.css" />
        <link rel="stylesheet" href="/assets/css/legacy-global.css" />
        <link rel="stylesheet" href="/assets/css/legacy-secondary.css" />
        <link rel="stylesheet" href="/assets/css/landing-hero.css" />
        <link rel="stylesheet" href="/assets/css/theme-patterns.css" />
        <link rel="stylesheet" href="/assets/css/theme-contrast.css" />
        <link rel="stylesheet" href="/assets/css/footer-theme.css" />
        <link rel="stylesheet" href="/assets/css/media-controls.css" />
        {css && <style dangerouslySetInnerHTML={{ __html: css }} />}
      </head>
      <body>
        <AlertBanner alertData={alertsData || undefined} />
        <HeaderNav
          headerData={headerData || undefined}
          logo={mediaOf(headerData?.customLogo) || mediaOf(settings?.logo)}
        />
        {children}
        <Footer
          footerData={footerData || undefined}
          logo={mediaOf(footerData?.logo) || mediaOf(settings?.logo)}
        />
        <ScrollAnimator />
        <script src="/assets/js/jquery.min.js" defer></script>
        <script src="/assets/js/functions.js" defer></script>
        <script src="/assets/js/legacy-functions.js" defer></script>
      </body>
    </html>
  )
}
