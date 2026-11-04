import type { Field } from 'payload'

export const HEX_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/

/** Optional hex color; empty = keep the stylesheet default. */
export const colorField = (name: string, label: string, condition?: (d: any, s: any) => boolean): Field => ({
  name,
  type: 'text',
  label,
  admin: { description: 'Hex color, e.g. #006747. Leave empty to keep the default.', condition },
  validate: (v: unknown) =>
    !v || (typeof v === 'string' && HEX_RE.test(v)) ? true : 'Must be a hex color like #006747 or #0a4',
})

export const linkFields: Field[] = [
  { name: 'label', type: 'text', required: true },
  { name: 'url', type: 'text', required: true },
  { name: 'newTab', type: 'checkbox', label: 'Open in new tab', defaultValue: false },
]
