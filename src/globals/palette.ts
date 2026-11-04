import type { Field } from 'payload'
import { colorField, HEX_RE } from './fields'

/** DU brand palette — single source for the admin dropdowns and the injected `--du-*` CSS variables. */
export const PALETTE = {
  purple: '#652B7C',
  violet: '#D15EFF',
  indigo: '#454E81',
  blue: '#367CFF',
  navy: '#000246',
  'navy-2': '#2C3881',
  steel: '#2C4681',
  'footer-line': '#744F84',
  white: '#FFFFFF',
  black: '#000000',
  'text-muted': '#495057',
  'lavender-grey': '#ACB1CD',
  'bg-soft': '#F9F6F9',
  'bg-pink': '#FBEEFF',
  'bg-pink-2': '#F9E7FF',
  'violet-16': 'rgba(209, 94, 255, .16)',
  'violet-25': 'rgba(209, 94, 255, .25)',
  'purple-10': 'rgba(101, 43, 124, .10)',
  'purple-68': 'rgba(101, 43, 124, .68)',
} as const
export type PaletteKey = keyof typeof PALETTE

export const FONTS = {
  poppins: { label: 'Poppins (DU)', family: "'Poppins', sans-serif", href: 'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap' },
  default: { label: 'Stylesheet default (Open Sans / Barlow Condensed)', family: null, href: null },
} as const

/**
 * Theme roles: each is a palette dropdown in Site Settings → Theme, and is written to the
 * stylesheet variables the existing CSS actually reads (incl. the shade variants it uses directly).
 */
export const THEME_ROLES: { name: string; label: string; default: PaletteKey; vars: string[] }[] = [
  { name: 'primary', label: 'Primary', default: 'purple', vars: ['--color-primary-usfgreen', '--color-primary-usfgreen-800'] },
  { name: 'secondary', label: 'Secondary', default: 'navy', vars: ['--color-secondary-evergreen', '--color-secondary-evergreen-800', '--color-secondary-evergreen-900', '--color-secondary-evergreen-950'] },
  { name: 'accent', label: 'Accent', default: 'violet', vars: ['--color-primary-gold', '--color-primary-gold-300'] },
  { name: 'highlight', label: 'Highlight (icons, small accents)', default: 'blue', vars: ['--color-accent-teal', '--color-accent-sky'] },
  { name: 'accentAlt', label: 'Alternate accent', default: 'indigo', vars: ['--color-accent-apple'] },
  { name: 'surface', label: 'Soft section background', default: 'bg-soft', vars: ['--color-secondary-sand', '--color-secondary-sand-100'] },
  { name: 'muted', label: 'Muted text', default: 'text-muted', vars: ['--color-neutral-slate', '--color-text-muted'] },
  { name: 'text', label: 'Body text', default: 'black', vars: ['--color-text-dark'] },
  { name: 'textLight', label: 'Text on dark backgrounds', default: 'white', vars: ['--color-text-light'] },
  { name: 'background', label: 'Page background', default: 'white', vars: ['--theme-page-bg'] },
  { name: 'link', label: 'Content links', default: 'purple', vars: ['--theme-link'] },
  { name: 'buttonBackground', label: 'Primary button background', default: 'purple', vars: ['--theme-button-bg'] },
  { name: 'buttonText', label: 'Primary button text', default: 'white', vars: ['--theme-button-text'] },
]

const title = (k: string) => k.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
const paletteOptions = [
  ...Object.entries(PALETTE).map(([k, v]) => ({ label: `${title(k)} (${v})`, value: k })),
  { label: 'Custom hex…', value: 'custom' },
]

/** Palette dropdown + a custom hex field shown only when "Custom hex…" is picked. */
export const themeColorFields = (name: string, label: string, def: PaletteKey): Field[] => [
  { name, type: 'select', label, options: paletteOptions, defaultValue: def },
  colorField(`${name}Custom`, `${label}: custom hex`, (_: any, s: any) => s?.[name] === 'custom'),
]

/** Resolves a stored role (palette key | 'custom' + hex | empty → role default) to a safe CSS color. */
export function resolveColor(theme: Record<string, any> | undefined, name: string, def: PaletteKey): string {
  const v = theme?.[name]
  if (v === 'custom') {
    const hex = theme?.[`${name}Custom`]
    return typeof hex === 'string' && HEX_RE.test(hex) ? hex : PALETTE[def]
  }
  return PALETTE[v as PaletteKey] ?? PALETTE[def]
}
