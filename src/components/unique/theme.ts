/**
 * ox-theme-settings / ox-header / ox-footer → CSS custom-property overrides for the proto-ox
 * tokens (assets/css/tokens.css). Only values that are set (and valid) are emitted, so an empty
 * configuration produces no CSS and the prototype defaults apply untouched.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */

/** WCAG relative luminance of a validated hex colour. */
function luminance(v: string): number {
  let h = v.slice(1)
  if (h.length === 3) h = h.replace(/./g, (c) => c + c)
  const n = parseInt(h, 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const x = c / 255
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
/** 'dark' when white text reads better on this background than charcoal (#1b1b1b) text. */
function toneOf(v: string): 'dark' | 'light' {
  const l = luminance(v)
  return contrast(l, 1) >= contrast(l, luminance('#1b1b1b')) ? 'dark' : 'light'
}
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i
const hex = (v: unknown) => (typeof v === 'string' && HEX.test(v) ? v : null)

export const BODY_FONTS: Record<string, { family: string; href?: string }> = {
  'dm-sans': { family: '"DM Sans", Arial, Helvetica, sans-serif' },
  inter: { family: 'Inter, Arial, Helvetica, sans-serif', href: 'https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,700;1,400&display=swap' },
  roboto: { family: 'Roboto, Arial, Helvetica, sans-serif', href: 'https://fonts.googleapis.com/css2?family=Roboto:ital,wght@0,400;0,500;0,700;1,400&display=swap' },
  'open-sans': { family: '"Open Sans", Arial, Helvetica, sans-serif', href: 'https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,400;0,500;0,700;1,400&display=swap' },
  system: { family: 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif' },
}
export const HEADING_FONTS: Record<string, { family: string; href?: string }> = {
  'source-serif-4': { family: '"Source Serif 4", "Tiempos Headline", Georgia, "Times New Roman", serif' },
  merriweather: { family: 'Merriweather, Georgia, serif', href: 'https://fonts.googleapis.com/css2?family=Merriweather:ital,wght@0,300;0,400;0,700;1,300&display=swap' },
  playfair: { family: '"Playfair Display", Georgia, serif', href: 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..700;1,400..700&display=swap' },
  georgia: { family: 'Georgia, "Times New Roman", serif' },
  'system-serif': { family: 'ui-serif, Georgia, "Times New Roman", serif' },
}

/** Extra Google Fonts stylesheets needed by the chosen fonts (DM Sans / Source Serif 4 always load). */
export function uqFontLinks(theme: any): string[] {
  const t = theme?.typography || {}
  return [BODY_FONTS[t.bodyFont]?.href, HEADING_FONTS[t.headingFont]?.href].filter(Boolean) as string[]
}

export function uqThemeCss(theme: any, header: any, footer: any): string {
  const rules: string[] = []
  const rule = (sel: string, decls: [string, string | null | undefined][]) => {
    const d = decls.filter(([, v]) => v).map(([k, v]) => `${k}:${v}`)
    if (d.length) rules.push(`${sel}{${d.join(';')}}`)
  }
  const pal = theme?.palette || {}
  const roles = theme?.roles || {}
  const typo = theme?.typography || {}

  // Raw palette — role tokens reference these, so overrides cascade into both themes.
  rule(':root', [
    ['--c-navy-950', hex(pal.navy950)],
    ['--c-navy-900', hex(pal.navy900)],
    ['--c-cyan-400', hex(pal.cyan400)],
    // "Accent / Azure 800 (#1d42a6)" is the light-theme accent + primary button (= --c-royal-800).
    ['--c-royal-800', hex(pal.azure800)],
    ['--c-sky-100', hex(pal.sky100)],
    ['--c-offwhite-100', hex(pal.offwhite100)],
    ['--c-ash-600', hex(pal.ash600)],
    ['--c-yellow-300', hex(pal.yellow300)],
    ['--c-teal-800', hex(pal.teal800)],
    ['--font-body', typo.bodyFont && typo.bodyFont !== 'dm-sans' ? BODY_FONTS[typo.bodyFont]?.family : null],
    ['--font-heading', typo.headingFont && typo.headingFont !== 'source-serif-4' ? HEADING_FONTS[typo.headingFont]?.family : null],
    ['--fw-heading', typeof typo.headingWeight === 'number' && typo.headingWeight !== 350 ? String(typo.headingWeight) : null],
  ])
  if (hex(pal.offwhite100)) rule('body', [['background-color', 'var(--c-offwhite-100)']])
  if (typeof typo.baseFontSize === 'number' && typo.baseFontSize !== 16 && typo.baseFontSize >= 10 && typo.baseFontSize <= 32) {
    rule('html', [['font-size', `${(typo.baseFontSize / 16) * 100}%`]])
  }

  // Role overrides (the role tokens are re-declared on every [data-theme], so scope them the same way).
  const btn = hex(roles.btnPrimaryBg)
  const btnText = btn ? (toneOf(btn) === 'light' ? 'var(--c-navy-950, #0a192f)' : 'var(--c-white, #fff)') : null
  rule(':root,[data-theme="light"]', [
    ['--surface', hex(roles.surfaceLight)],
    ['--caption-bg', hex(roles.surfaceLight)],
    ['--heading', hex(roles.headingLight)],
    ['--text', hex(roles.textLight)],
    ['--link-underline', hex(roles.linkUnderline)],
    ['--btn-bg', btn],
    ['--btn-border', btn],
    ['--btn-focus-bg', btn],
    ['--btn-focus-border', btn],
    ['--btn-text', btnText],
  ])
  rule('[data-theme="dark"]', [
    ['--surface', hex(roles.surfaceDark)],
    ['--caption-bg', hex(roles.surfaceDark)],
    ['--heading', hex(roles.headingDark)],
    ['--text', hex(roles.textDark)],
  ])

  // Header
  const hs = header?.styling || {}
  const hb = header?.branding || {}
  rule('.c-header', [
    ['--surface', hex(hs.customBg)],
    ['color', hex(hs.customText)],
    ['--text-strong', hex(hs.customText)],
  ])
  if (hex(hs.customText)) rule('.c-header__pill,.c-header__toggle', [['color', hex(hs.customText)]])
  // 88 is the CMS default and means "original size"; any other value is an explicit override.
  // An explicit size lifts the default height cap so the logo is never distorted.
  if (typeof hb.logoWidth === 'number' && hb.logoWidth > 0 && hb.logoWidth !== 88) rule('.c-header__logo img', [['width', `${hb.logoWidth}px`], ['max-height', 'none']])
  if (typeof hb.logoHeight === 'number' && hb.logoHeight > 0 && hb.logoHeight !== 88) rule('.c-header__logo img', [['height', `${hb.logoHeight}px`], ['max-height', 'none']])
  if (hs.overlayOnHero === false) {
    rules.push('body:has(.c-hero) .c-header:not(.is-pinned){position:relative;background-color:var(--surface)}')
    rules.push('.c-hero__stage{padding-top:0}')
  }

  // Footer
  const fs = footer?.styling || {}
  const fb = footer?.branding || {}
  if (fs.theme === 'dark') {
    // components.css hard-codes the light footer (white / navy); the dark option re-themes it.
    rules.push(
      '.c-footer[data-theme="dark"]{background:var(--surface);color:var(--text-strong)}' +
        '.c-footer[data-theme="dark"] .c-footer__main,.c-footer[data-theme="dark"] .c-footer__social{border-top-color:rgb(255 255 255 / .1)}',
    )
  }
  rule('.c-footer', [
    ['background-color', hex(fs.customBg)],
    ['color', hex(fs.customText)],
    ['--text-strong', hex(fs.customText)],
    ['--heading', hex(fs.customText)],
  ])
  const hasCustomW = typeof fb.logoWidth === 'number' && fb.logoWidth > 0 && fb.logoWidth !== 132
  const hasCustomH = typeof fb.logoHeight === 'number' && fb.logoHeight > 0 && fb.logoHeight !== 132
  if (hasCustomW || hasCustomH) {
    rule('.c-footer__logo img', [
      ['width', hasCustomW ? `${fb.logoWidth}px` : 'auto'],
      ['height', hasCustomH ? `${fb.logoHeight}px` : 'auto'],
      ['max-width', 'none'],
      ['max-height', 'none'],
    ])
  }

  return rules.join('')
}
