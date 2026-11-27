/**
 * du-theme-settings → CSS custom-property overrides for /public/du-assets/css/du.css tokens.
 * Only valid, set values are emitted, so an empty configuration keeps the stylesheet defaults.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i
const hex = (v: unknown) => (typeof v === 'string' && HEX.test(v) ? v : null)

const HEADING_FONTS: Record<string, { family: string; href?: string }> = {
  newsreader: { family: '"Newsreader",Georgia,serif' },
  jakarta: { family: '"Plus Jakarta Sans","DM Sans",Arial,sans-serif', href: 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700&display=swap' },
  georgia: { family: 'Georgia,"Times New Roman",serif' },
}
const BODY_FONTS: Record<string, { family: string; href?: string }> = {
  'dm-sans': { family: '"DM Sans",Arial,sans-serif' },
  inter: { family: 'Inter,Arial,sans-serif', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&display=swap' },
  system: { family: 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif' },
}

export function duFontLinks(theme: any): string[] {
  const t = theme?.typography || {}
  return [HEADING_FONTS[t.headingFont]?.href, BODY_FONTS[t.bodyFont]?.href].filter(Boolean) as string[]
}

export function duThemeCss(theme: any): string {
  const p = theme?.palette || {}
  const t = theme?.typography || {}
  const decls: [string, string | null][] = [
    ['--c-purple-700', hex(p.purple700)],
    ['--c-purple-800', hex(p.purple800)],
    ['--c-purple-900', hex(p.purple900)],
    ['--c-purple-950', hex(p.purple950)],
    ['--c-purple-100', hex(p.purple100)],
    ['--c-surface', hex(p.surface)],
    ['--c-gold-300', hex(p.gold300)],
    ['--c-gold-200', hex(p.gold200)],
    ['--c-gold-100', hex(p.gold100)],
    ['--c-ink', hex(p.ink)],
    ['--c-text', hex(p.text)],
    ['--c-line', hex(p.line)],
    ['--font-heading', t.headingFont && t.headingFont !== 'newsreader' ? HEADING_FONTS[t.headingFont]?.family || null : null],
    ['--font-body', t.bodyFont && t.bodyFont !== 'dm-sans' ? BODY_FONTS[t.bodyFont]?.family || null : null],
  ]
  const body = decls.filter(([, v]) => v).map(([k, v]) => `${k}:${v}`)
  return body.length ? `:root{${body.join(';')}}` : ''
}

/** Values for <html data-sticky data-hero data-bar> (du.js also honours URL overrides). */
export const duLookAttrs = (theme: any): { sticky: string; hero: string; bar: string } => {
  const t = theme?.typography || {}
  const sticky = t.sticky === 'smart' || t.sticky === 'plain' ? t.sticky : 'compact'
  const hero = t.heroStyle === 'white' || t.heroStyle === 'tint' || t.heroStyle === 'classic' ? t.heroStyle : 'photo'
  const bar = t.highlightsBarStyle === 'lavender' || t.highlightsBarStyle === 'gold' || t.highlightsBarStyle === 'cream' ? t.highlightsBarStyle : 'white'
  return { sticky, hero, bar }
}

/** Value for <html data-sticky="…"> (du.js also honours ?sticky=). */
export const duSticky = (theme: any): string => duLookAttrs(theme).sticky
