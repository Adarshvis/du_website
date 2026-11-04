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

export const FONTS = {
  default: { label: 'Original (Open Sans / Barlow Condensed)', family: null, href: null },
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
