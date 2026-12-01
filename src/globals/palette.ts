import type { Field } from 'payload'
import { colorField, HEX_RE } from './fields'

/** Original USF brand palette (values from proto/assets/css/tokens.css) for the admin theme dropdowns. */
export const PALETTE = {
  usfgreen: '#006747',
  evergreen: '#005432',
  gold: '#CFC493',
  apple: '#9CCB3B',
  teal: '#009374',
  sky: '#29AFCE',
  sand: '#EDEBD1',
  slate: '#466069',
  grey: '#747777',
  white: '#FFFFFF',
  black: '#000000',
} as const
export type PaletteKey = keyof typeof PALETTE

/** Value meaning "no override": the original stylesheet color is used. */
export const ORIGINAL = 'original'

/** Google Fonts stylesheet for one family (regular, medium, bold + italic). */
const gf = (family: string) => `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, '+')}:ital,wght@0,400;0,500;0,700;1,400&display=swap`

/** Site-wide font choices (body + headings). Add a family here and it appears in Site Settings → Theme → Font. */
export const FONTS = {
  default: { label: 'Original (Open Sans / Barlow Condensed)', family: null, href: null },
  poppins: { label: 'Poppins', family: '"Poppins", Arial, sans-serif', href: gf('Poppins') },
  inter: { label: 'Inter', family: '"Inter", Arial, sans-serif', href: gf('Inter') },
  roboto: { label: 'Roboto', family: '"Roboto", Arial, sans-serif', href: gf('Roboto') },
  lato: { label: 'Lato', family: '"Lato", Arial, sans-serif', href: 'https://fonts.googleapis.com/css2?family=Lato:ital,wght@0,400;0,700;1,400&display=swap' },
  montserrat: { label: 'Montserrat', family: '"Montserrat", Arial, sans-serif', href: gf('Montserrat') },
  sourcesans: { label: 'Source Sans 3', family: '"Source Sans 3", Arial, sans-serif', href: gf('Source Sans 3') },
  nunito: { label: 'Nunito Sans', family: '"Nunito Sans", Arial, sans-serif', href: gf('Nunito Sans') },
  worksans: { label: 'Work Sans', family: '"Work Sans", Arial, sans-serif', href: gf('Work Sans') },
  raleway: { label: 'Raleway', family: '"Raleway", Arial, sans-serif', href: gf('Raleway') },
  dmsans: { label: 'DM Sans', family: '"DM Sans", Arial, sans-serif', href: gf('DM Sans') },
  merriweather: { label: 'Merriweather (serif)', family: '"Merriweather", Georgia, serif', href: 'https://fonts.googleapis.com/css2?family=Merriweather:ital,wght@0,400;0,700;1,400&display=swap' },
  sourceserif: { label: 'Source Serif 4 (serif)', family: '"Source Serif 4", Georgia, serif', href: gf('Source Serif 4') },
} as const

/**
 * Theme roles: each is a palette dropdown in Site Settings → Theme, and is written to the
 * stylesheet variables the existing CSS actually reads (incl. the shade variants it uses directly).
 * Every role defaults to "Original", which injects nothing and keeps the prototype's colors.
 */
export const THEME_ROLES: { name: string; label: string; vars: string[] }[] = [
  { name: 'primary', label: 'Primary', vars: ['--color-primary-usfgreen', '--color-primary-usfgreen-800'] },
  { name: 'secondary', label: 'Secondary', vars: ['--color-secondary-evergreen', '--color-secondary-evergreen-800', '--color-secondary-evergreen-900', '--color-secondary-evergreen-950'] },
  { name: 'accent', label: 'Accent', vars: ['--color-primary-gold', '--color-primary-gold-300'] },
  { name: 'highlight', label: 'Highlight (icons, small accents)', vars: ['--color-accent-teal', '--color-accent-sky'] },
  { name: 'accentAlt', label: 'Alternate accent', vars: ['--color-accent-apple'] },
  { name: 'surface', label: 'Soft section background', vars: ['--color-secondary-sand', '--color-secondary-sand-100'] },
  { name: 'muted', label: 'Muted text', vars: ['--color-neutral-slate', '--color-text-muted'] },
  { name: 'text', label: 'Body text', vars: ['--color-text-dark'] },
  { name: 'textLight', label: 'Text on dark backgrounds', vars: ['--color-text-light'] },
  { name: 'background', label: 'Page background', vars: ['--theme-page-bg'] },
  { name: 'link', label: 'Content links', vars: ['--theme-link'] },
  { name: 'buttonBackground', label: 'Primary button background', vars: ['--theme-button-bg'] },
  { name: 'buttonText', label: 'Primary button text', vars: ['--theme-button-text'] },
]

const title = (k: string) => k.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
const paletteOptions = [
  { label: 'Original (stylesheet default)', value: ORIGINAL },
  ...Object.entries(PALETTE).map(([k, v]) => ({ label: `${title(k)} (${v})`, value: k })),
  { label: 'Custom hex…', value: 'custom' },
]

/** Palette dropdown + a custom hex field shown only when "Custom hex…" is picked. */
export const themeColorFields = (name: string, label: string): Field[] => [
  { name, type: 'select', label, options: paletteOptions, defaultValue: ORIGINAL },
  colorField(`${name}Custom`, `${label}: custom hex`, (_: any, s: any) => s?.[name] === 'custom'),
]

/** Resolves a stored role to a safe CSS color, or null for "Original" / empty / invalid (no override). */
export function resolveColor(theme: Record<string, any> | undefined, name: string): string | null {
  const v = theme?.[name]
  if (v === 'custom') {
    const hex = theme?.[`${name}Custom`]
    return typeof hex === 'string' && HEX_RE.test(hex) ? hex : null
  }
  return PALETTE[v as PaletteKey] ?? null
}
