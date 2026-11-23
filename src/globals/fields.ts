import type { Field } from 'payload'

export const HEX_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/

/** Admin UI for every hex colour field: colour wheel + hex box (src/components/admin/ColorPicker.tsx). */
export const COLOR_PICKER = { components: { Field: '/components/admin/ColorPicker#ColorPicker' } } as const

/** Optional hex color; empty = keep the stylesheet default. */
export const colorField = (name: string, label: string, condition?: (d: any, s: any) => boolean): Field => ({
  name,
  type: 'text',
  label,
  admin: { description: 'Pick a colour or paste a hex value. Leave empty to keep the default.', condition, ...COLOR_PICKER },
  validate: (v: unknown) =>
    !v || (typeof v === 'string' && HEX_RE.test(v)) ? true : 'Must be a hex color like #006747 or #0a4',
})

export const linkFields: Field[] = [
  { name: 'label', type: 'text', required: true },
  { name: 'url', type: 'text', required: true },
  { name: 'newTab', type: 'checkbox', label: 'Open in new tab', defaultValue: false },
]
