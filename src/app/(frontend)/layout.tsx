import React from 'react'
import type { Metadata } from 'next'
import { HeaderNav } from '@/components/HeaderNav'
import { Footer } from '@/components/Footer'
import { AlertBanner } from '@/components/AlertBanner'
import { ScrollAnimator } from '@/components/ScrollAnimator'
import { OxHeader } from '@/components/ox/OxHeader'
import { OxFooter } from '@/components/ox/OxFooter'
import { OxHeaderRuntime } from '@/components/ox/OxRuntime'
import { oxFontLinks, oxThemeCss } from '@/components/ox/theme'
import { HEX_RE } from '@/globals/fields'
import { FONTS, THEME_ROLES, resolveColor } from '@/globals/palette'
import { buttonTextFor, contentLinkFor, themeContrastCss } from '@/components/blocks/util'
import {
  getAlertsData,
  getChrome,
  getSiteSettingsData,
  getOxThemeSettings,
  getUbThemeSettings,
  mediaOf,
} from '@/lib/payload'
import { UbFooter, UbHeader } from '@/components/ub/UbChrome'
import { UbReady } from '@/components/ub/UbReady'
import { ubThemeCss } from '@/components/ub/theme'
import { UqHeader } from '@/components/unique/UqHeader'
import { UqFooter } from '@/components/unique/UqFooter'
import { UqHeaderRuntime } from '@/components/unique/UqRuntime'
import { uqFontLinks, uqThemeCss } from '@/components/unique/theme'
import { getUqThemeSettings } from '@/lib/unique'
import { withoutMissingMedia } from '@/lib/unique-media'
import { DuHeader } from '@/components/du/DuHeader'
import { DuFooter } from '@/components/du/DuFooter'
import { DuA11yFab } from '@/components/du/DuA11yPanel'
import { DuToTop } from '@/components/du/DuToTop'
import { duFontLinks, duLookAttrs, duThemeCss } from '@/components/du/theme'
import { getDuLastUpdated, getDuThemeSettings } from '@/lib/payload'

const hex = (v?: string | null) => (v && HEX_RE.test(v) ? v : null)
const fontKey = (v: unknown): keyof typeof FONTS => (typeof v === 'string' && v in FONTS ? (v as keyof typeof FONTS) : 'default')

/**
 * Site Settings → Font applies to every template. "Original" (default) leaves each template's own fonts.
 * Older stylesheets hard-code families on many elements (and form controls never inherit), so a chosen
 * font must win everywhere; code keeps its monospace face. Values come from the fixed FONTS map only.
 */
const SITE_FONT_SEL = 'body :where(:not(code, pre, kbd, samp, code *, pre *))'
function siteFont(settings: any) {
  const f = FONTS[fontKey(settings?.theme?.font)]
  return { href: f.href, family: f.family, css: f.family ? `${SITE_FONT_SEL}{font-family:${f.family} !important}` : '' }
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettingsData()
  if (settings?.siteTemplate === 'unique') {
    const header: any = (await getChrome('unique')).header
    const og = mediaOf(settings?.ogImage)
    const name = header?.branding?.siteName || 'University Name'
    return {
      title: { default: name, template: `%s – ${name}` },
      description: settings?.metaDescription || undefined,
      icons: { icon: mediaOf(settings?.favicon)?.url || '/unique-assets/images/logo.svg' },
      openGraph: og?.url ? { images: [og.url] } : undefined,
    }
  }
  if (settings?.siteTemplate === 'ub') {
    const name = (await getChrome('ub')).header?.siteName || 'University Name'
    const og = mediaOf(settings?.ogImage)
    return {
      title: { default: name, template: `%s – ${name}` },
      description: settings?.metaDescription || undefined,
      icons: { icon: mediaOf(settings?.favicon)?.url || '/ub-assets/favicon.svg' },
      openGraph: og?.url ? { images: [og.url] } : undefined,
    }
  }
  if (settings?.siteTemplate === 'du') {
    const duHeader: any = (await getChrome('du')).header
    const og = mediaOf(settings?.ogImage)
    const name = duHeader?.branding?.siteName || 'University of Delhi'
    const duFavicon = mediaOf(settings?.favicon)?.url
    return {
      title: { default: name, template: `%s – ${name}` },
      description: settings?.metaDescription || undefined,
      icons: {
        icon: duFavicon || [
          { url: '/du-assets/images/favicon-32.png', sizes: '32x32', type: 'image/png' },
          { url: '/du-assets/images/favicon.png', sizes: '64x64', type: 'image/png' },
        ],
        apple: duFavicon || '/du-assets/images/favicon-180.png',
      },
      openGraph: og?.url ? { images: [og.url] } : undefined,
    }
  }
  if (settings?.siteTemplate === 'ox') {
    const oxHeader: any = (await getChrome('ox')).header
    const og = mediaOf(settings?.ogImage)
    const favicon = mediaOf(settings?.favicon)
    const name = oxHeader?.branding?.siteName || 'University Name'
    return {
      title: { default: name, template: `%s – ${name}` },
      description: settings?.metaDescription || undefined,
      icons: { icon: favicon?.url || '/ox-assets/images/logo.svg' },
      openGraph: og?.url ? { images: [og.url] } : undefined,
    }
  }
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

  const style = h.overlayStyle || 'gradient'
  const start = hex(h.overlayColor)
  const end = hex(h.overlayColorEnd)
  const op = typeof h.overlayOpacity === 'number' ? Math.min(100, Math.max(0, h.overlayOpacity)) : 75
  const custom = style !== 'gradient' || start || end || op !== 75 || (h.overlayDirection || 'down') !== 'down'
  if (custom) {
    const a = op / 100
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
      ['height', style === 'gradient' ? null : '100%'],
    ])
  }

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
  if (h.stickyBackgroundColor) {
    rule('.header--scrolled', [['--header-sticky-bg', hex(h.stickyBackgroundColor)]])
  }
}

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
  const family = FONTS[fontKey(t.font)].family
  const color = Object.fromEntries(THEME_ROLES.map((r) => [r.name, resolveColor(t, r.name)]))
  rule(':root', [
    ...THEME_ROLES.flatMap((r) => r.vars.map((v) => [v, color[r.name]] as [string, string | null])),
    ['--font-family-primary', family],
    ['--font-family-secondary', family],
  ])
  rule('body', [['background-color', color.background], ['font-family', family]])
  if (family) rule(SITE_FONT_SEL, [['font-family', `${family} !important`]])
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
  const contrast = themeContrastCss(color)
  if (contrast) rules.push(contrast)
  headerCss(header, rule)
  return rules.join('')
}

export default async function FrontendLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const settings = await getSiteSettingsData()
  const isOxford = settings?.siteTemplate === 'ox'

  // =========================================================================
  // Template 4 — Unique (best of Templates 1–3 on the Template 2 design system)
  // =========================================================================
  if (settings?.siteTemplate === 'unique') {
    // Header / footer content falls back to the Template 2 (then Template 1) globals where empty.
    const [chrome, theme] = await Promise.all([getChrome('unique'), getUqThemeSettings()])
    // uploads whose file is missing on disk are dropped, so the logo falls back to the site name
    const { header, footer } = withoutMissingMedia({ header: chrome.header, footer: chrome.footer })
    const css = uqThemeCss(theme, header, footer)
    const site = siteFont(settings)
    return (
      <html lang="en" className="no-js" data-template="unique" suppressHydrationWarning>
        <head>
          <script
            dangerouslySetInnerHTML={{
              __html: `document.documentElement.className = document.documentElement.className.replace('no-js', 'js');`,
            }}
          />
          {/* Barlow Condensed + Open Sans, self-hosted (Template 1 fonts, copied into unique-assets) */}
          <link rel="stylesheet" href="/unique-assets/css/fonts.css" precedence="uq-fonts" />
          {uqFontLinks(theme).map((href) => (
            <link key={href} rel="stylesheet" href={href} precedence="uq-fonts" />
          ))}
          <link rel="stylesheet" href="/unique-assets/css/tokens.css?v=3" precedence="uq" />
          <link rel="stylesheet" href="/unique-assets/css/base.css?v=3" precedence="uq" />
          <link rel="stylesheet" href="/unique-assets/css/components.css?v=4" precedence="uq" />
          <link rel="stylesheet" href="/assets/css/footer-osm.css?v=1" precedence="uq" />
          <link rel="stylesheet" href="/unique-assets/css/pages/sections.css?v=3" precedence="uq" />
          <link rel="stylesheet" href="/unique-assets/css/pages/news-events.css?v=3" precedence="uq" />
          <link rel="stylesheet" href="/unique-assets/css/pages/utility.css?v=3" precedence="uq" />
          <link rel="stylesheet" href="/unique-assets/css/unique.css?v=3" precedence="uq" />
          <link rel="stylesheet" href="/unique-assets/css/look.css?v=3" precedence="uq" />
          {/* generated from validated hex values / fixed font maps only (components/unique/theme.ts) */}
          {css && <style href={`uq-theme-${css.length}-${[...css].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 0)}`} precedence="uq-theme" dangerouslySetInnerHTML={{ __html: css }} />}
          {site.href && <link rel="stylesheet" href={site.href} precedence="site-font" />}
          {site.css && <style href={`site-font-${fontKey(settings?.theme?.font)}`} precedence="site-font" dangerouslySetInnerHTML={{ __html: site.css }} />}
        </head>
        <body>
          <UqHeader data={header} />
          {children}
          <UqFooter data={footer} />
          <UqHeaderRuntime />
        </body>
      </html>
    )
  }

  // =========================================================================
  // Template 5 — DU redesign (du)
  // =========================================================================
  if (settings?.siteTemplate === 'du') {
    const [{ header: duHeaderData, footer: duFooterData }, duTheme, duUpdated] = await Promise.all([getChrome('du'), getDuThemeSettings(), getDuLastUpdated()])
    const duCss = duThemeCss(duTheme)
    const look = duLookAttrs(duTheme)
    const site = siteFont(settings)
    return (
      <html
        lang="en"
        className="no-js"
        data-template="du"
        data-hero={look.hero}
        data-bar={look.bar}
        data-sticky={look.sticky}
        // du.css sets html{scroll-behavior:smooth}; this tells Next.js to switch it off during route changes
        data-scroll-behavior="smooth"
        suppressHydrationWarning
      >
        <head>
          <script
            dangerouslySetInnerHTML={{
              __html: `try{var d=document.documentElement;d.className=d.className.replace('no-js','js');var sz=Number(localStorage.getItem('du-size'));if(sz>=0.85&&sz<=1.3){d.style.setProperty('--root',Math.round(sz*100)+'%');d.style.setProperty('--ts',String(sz));}if(localStorage.getItem('du-hc')==='1')d.classList.add('hc');if(localStorage.getItem('du-lang')==='hi')d.lang='hi';}catch(e){}` +
                // Accessibility Adjustments panel: re-apply the saved choices (localStorage du-a11y) before first paint,
                // with the same key → class / CSS variable mapping as applyA11y() in du-assets/js/du.js
                `try{var a=JSON.parse(localStorage.getItem('du-a11y')||'{}')||{};for(var k in a){if(!/^[a-z][a-z0-9-]*$/.test(k))continue;var v=a[k];if(v===true)d.classList.add('a11y-'+k);else if(typeof v==='number'&&isFinite(v)){d.classList.add('a11y-'+k);d.style.setProperty('--a11y-'+k,String(v));}else if(typeof v==='string'){if(/^#[0-9a-f]{6}$/i.test(v)){d.classList.add('a11y-'+k);d.style.setProperty('--a11y-'+k,v);}else if(/^[a-z]+$/.test(v))d.classList.add('a11y-'+k+'-'+v);}}if(sessionStorage.getItem('du-a11y-hide')==='1')d.classList.add('a11y-hidebtn');}catch(e){}`,
            }}
          />
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Source+Sans+3:wght@400;500;600;700&family=Source+Serif+4:opsz,wght@8..60,500;8..60,600&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Tiro+Devanagari+Sanskrit&family=Newsreader:opsz,wght@6..72,400&family=Noto+Serif+Devanagari:wght@400&display=swap" precedence="du-fonts" />
          {duFontLinks(duTheme).map((href) => (
            <link key={href} rel="stylesheet" href={href} precedence="du-fonts" />
          ))}
          <link rel="stylesheet" href="/du-assets/css/du.css?v=154" precedence="du" />
          <link rel="stylesheet" href="/assets/css/footer-osm.css?v=1" precedence="du" />
          {duCss && <style href={`du-theme-${duCss.length}`} precedence="du-theme" dangerouslySetInnerHTML={{ __html: duCss }} />}
          {site.href && <link rel="stylesheet" href={site.href} precedence="site-font" />}
          {site.css && <style href={`site-font-${fontKey(settings?.theme?.font)}`} precedence="site-font" dangerouslySetInnerHTML={{ __html: site.css }} />}
        </head>
        <body>
          <DuHeader data={duHeaderData} />
          {children}
          <DuFooter data={duFooterData} lastUpdated={duUpdated} />
          <DuA11yFab />
          <DuToTop />
        </body>
      </html>
    )
  }

  // =========================================================================
  // Template 3 — Buffalo-style
  // =========================================================================
  if (settings?.siteTemplate === 'ub') {
    // Header / footer content falls back to the Template 4 (hub), then Template 2 / 1 globals where empty.
    const [chrome, theme] = await Promise.all([getChrome('ub'), getUbThemeSettings()])
    // uploads whose file is missing on disk are dropped, so the logo / footer map fall back cleanly
    const { header, footer } = withoutMissingMedia({ header: chrome.header, footer: chrome.footer })
    const { fontsHref, css } = ubThemeCss(theme)
    const site = siteFont(settings)
    return (
      <html lang="en" data-template="ub" suppressHydrationWarning>
        <head>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link rel="stylesheet" href={fontsHref} precedence="ub-fonts" />
          <link rel="stylesheet" href="/ub-assets/ub.css?v=2" precedence="ub" />
          <link rel="stylesheet" href="/assets/css/footer-osm.css?v=1" precedence="ub" />
          {/* generated from validated hex values / a fixed font map only (components/ub/theme.ts) */}
          {css && <style href={`ub-theme-${css.length}`} precedence="ub-theme" dangerouslySetInnerHTML={{ __html: css }} />}
          {site.href && <link rel="stylesheet" href={site.href} precedence="site-font" />}
          {site.css && <style href={`site-font-${fontKey(settings?.theme?.font)}`} precedence="site-font" dangerouslySetInnerHTML={{ __html: site.css }} />}
          <script src="/ub-assets/ub.js" defer />
        </head>
        <body className="ub-body">
          <UbHeader h={header} />
          {children}
          <UbFooter f={footer} h={header} />
          <UbReady />
        </body>
      </html>
    )
  }

  // =========================================================================
  // Template 2 — Oxford-Style (proto-ox)
  // =========================================================================
  if (isOxford) {
    // Header / footer content falls back to the Template 4 (hub), then Template 1 globals where the ox globals are empty.
    const [{ header: oxHeaderData, footer: oxFooterData }, oxThemeSettings] = await Promise.all([
      getChrome('ox'),
      getOxThemeSettings(),
    ])
    const oxCss = oxThemeCss(oxThemeSettings, oxHeaderData, oxFooterData)
    const site = siteFont(settings)

    return (
      <html lang="en-GB" className="no-js" data-template="ox" suppressHydrationWarning>
        <head>
          <script
            dangerouslySetInnerHTML={{
              __html: `document.documentElement.className = document.documentElement.className.replace('no-js', 'js');`,
            }}
          />
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link
            rel="stylesheet"
            href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,700;1,9..40,400;1,9..40,500&family=Source+Serif+4:ital,opsz,wght@0,8..60,300..500;1,8..60,300..500&display=swap"
            precedence="ox-fonts"
          />
          {oxFontLinks(oxThemeSettings).map((href) => (
            <link key={href} rel="stylesheet" href={href} precedence="ox-fonts" />
          ))}
          <link rel="stylesheet" href="/ox-assets/css/tokens.css" precedence="ox" />
          <link rel="stylesheet" href="/ox-assets/css/base.css" precedence="ox" />
          <link rel="stylesheet" href="/ox-assets/css/components.css?v=2" precedence="ox" />
          <link rel="stylesheet" href="/assets/css/footer-osm.css?v=1" precedence="ox" />
          <link rel="stylesheet" href="/ox-assets/css/pages/sections.css" precedence="ox" />
          <link rel="stylesheet" href="/ox-assets/css/pages/news-events.css" precedence="ox" />
          <link rel="stylesheet" href="/ox-assets/css/pages/utility.css" precedence="ox" />
          {oxCss && (
            // generated from validated hex values / fixed font maps only (see components/ox/theme.ts)
            <style href={`ox-theme-${oxCss.length}-${[...oxCss].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 0)}`} precedence="ox-theme" dangerouslySetInnerHTML={{ __html: oxCss }} />
          )}
          {site.href && <link rel="stylesheet" href={site.href} precedence="site-font" />}
          {site.css && <style href={`site-font-${fontKey(settings?.theme?.font)}`} precedence="site-font" dangerouslySetInnerHTML={{ __html: site.css }} />}
        </head>
        <body>
          <OxHeader data={oxHeaderData} />
          {children}
          <OxFooter data={oxFooterData} />
          <OxHeaderRuntime />
        </body>
      </html>
    )
  }

  // =========================================================================
  // Template 1 — USF (Default)
  // =========================================================================
  // Header / footer content falls back to the Template 4 (hub), then Template 2 globals where these are empty.
  const [{ header: headerData, footer: footerData, otherLogo }, alertsData] = await Promise.all([
    getChrome('usf'),
    getAlertsData(),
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
        <link rel="stylesheet" href="/assets/css/profile-cards.css" />
        <link rel="stylesheet" href="/assets/css/directory-grid.css" />
        <link rel="stylesheet" href="/assets/css/ebook-catalog.css?v=1.2" />
        <link rel="stylesheet" href="/assets/css/news-updates.css?v=2.0" />
        {css && <style dangerouslySetInnerHTML={{ __html: css }} />}
      </head>
      <body>
        <AlertBanner alertData={alertsData || undefined} />
        <HeaderNav
          headerData={headerData || undefined}
          logo={mediaOf(headerData?.customLogo) || mediaOf(settings?.logo) || otherLogo}
        />
        {children}
        <Footer
          footerData={footerData || undefined}
          logo={mediaOf(footerData?.logo) || mediaOf(settings?.logo) || otherLogo}
        />
        <ScrollAnimator />
        <script src="/assets/js/jquery.min.js" defer></script>
        <script src="/assets/js/functions.js" defer></script>
        <script src="/assets/js/legacy-functions.js" defer></script>
      </body>
    </html>
  )
}
