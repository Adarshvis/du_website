import React from 'react'
import type { Metadata } from 'next'
import { HeaderNav } from '@/components/HeaderNav'
import { Footer } from '@/components/Footer'
import { AlertBanner } from '@/components/AlertBanner'
import { ScrollAnimator } from '@/components/ScrollAnimator'
import { HEX_RE } from '@/globals/fields'
import { FONTS, PALETTE, THEME_ROLES, resolveColor } from '@/globals/palette'
import {
  getHeaderData,
  getFooterData,
  getAlertsData,
  getSiteSettingsData,
  mediaOf,
} from '@/lib/payload'

const hex = (v?: string | null) => (v && HEX_RE.test(v) ? v : null)
const fontKey = (v: unknown): keyof typeof FONTS => (typeof v === 'string' && v in FONTS ? (v as keyof typeof FONTS) : 'poppins')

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
  const family = FONTS[fontKey(t.font)].family // null = keep stylesheet fonts (rule() drops nulls)
  rule(':root', [
    ...Object.entries(PALETTE).map(([k, v]) => [`--du-${k}`, v] as [string, string]),
    ...THEME_ROLES.flatMap((r) => {
      const c = resolveColor(t, r.name, r.default)
      return r.vars.map((v) => [v, c] as [string, string])
    }),
    ['--du-font', family],
    ['--font-family-primary', family],
    ['--font-family-secondary', family],
  ])
  rule('body', [['background-color', 'var(--theme-page-bg)'], ['font-family', family]])
  rule('#content a:not(.button)', [['color', 'var(--theme-link)']])
  rule('.button--primary', [
    ['background-color', 'var(--theme-button-bg)'],
    ['border-color', 'var(--theme-button-bg)'],
    ['color', 'var(--theme-button-text)'],
  ])
  rule('.header__global', [['background-color', hex(header?.backgroundColor)]])
  rule('.header__nav-link,.header__utilities-link:not(.button)', [['color', hex(header?.textColor)]])
  rule('.footer--map', [
    ['background-color', hex(footer?.backgroundColor)],
    ['color', hex(footer?.textColor)],
  ])
  rule('.footer--map a', [['color', hex(footer?.textColor)]])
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
