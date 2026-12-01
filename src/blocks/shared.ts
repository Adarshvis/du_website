import type { Field } from 'payload'
import { COLOR_PICKER } from '../globals/fields'

const HEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/
const validateHex = (v: unknown) =>
  !v || (typeof v === 'string' && HEX.test(v)) ? true : 'Use a hex color such as #006747 or #fff'

export const colorPresets = [
  { label: 'White (#FFFFFF)', value: 'white' },
  { label: 'Theme: Primary', value: 'usfgreen' },
  { label: 'Theme: Secondary', value: 'evergreen' },
  { label: 'Theme: Alternate accent', value: 'apple' },
  { label: 'Theme: Accent', value: 'gold' },
  { label: 'Theme: Soft section background', value: 'sand' },
  { label: 'Dark Charcoal (#1B1B1B)', value: 'dark' },
  { label: 'Slate (#333333)', value: 'slate' },
  { label: 'Transparent', value: 'transparent' },
]

/** Upload field to the media collection. */
export const media = (name: string, label: string, extra: Partial<Field> = {}): Field =>
  ({ name, type: 'upload', relationTo: 'media', label, ...extra }) as Field

const hexField = (name: string, label: string): Field => ({
  name,
  type: 'text',
  label,
  validate: validateHex,
  admin: { description: 'Optional custom colour (pick or paste a hex). Overrides the preset above.', ...COLOR_PICKER },
})

const appearanceFields: Field[] = [
  {
    name: 'backgroundColor',
    type: 'select',
    label: 'Background Color (preset)',
    admin: { description: 'Leave empty for the block default.' },
    options: colorPresets,
  },
  hexField('backgroundColorCustom', 'Background Color (custom hex)'),
  {
    name: 'textColor',
    type: 'select',
    label: 'Text Color (preset)',
    options: [
      { label: 'Automatic', value: 'default' },
      { label: 'White (#FFFFFF)', value: 'white' },
      { label: 'Dark Charcoal (#1B1B1B)', value: 'charcoal' },
      { label: 'Theme: Primary', value: 'green' },
      { label: 'Theme: Accent', value: 'gold' },
    ],
  },
  hexField('textColorCustom', 'Text Color (custom hex)'),
  media('backgroundImage', 'Background Image'),
  {
    name: 'backgroundOverlay',
    type: 'select',
    label: 'Image Overlay',
    options: [
      { label: 'None', value: 'none' },
      { label: 'Dark dim (for contrast)', value: 'dark' },
      { label: 'USF green tint', value: 'green-tint' },
      { label: 'Gradient fade', value: 'gradient' },
      { label: 'Light translucent', value: 'light' },
    ],
  },
  {
    name: 'backgroundPattern',
    type: 'select',
    label: 'Pattern / Decoration',
    options: [
      { label: 'None', value: 'none' },
      { label: 'Connected lines (left)', value: 'lines-left' },
      { label: 'Connected lines (right)', value: 'lines-right' },
      { label: 'Bull silhouette watermark', value: 'bull-watermark' },
      { label: 'Gradient (left to right)', value: 'gradient-left' },
      { label: 'Gradient (right to left)', value: 'gradient-right' },
      { label: 'Top / bottom borders', value: 'borders' },
    ],
  },
  {
    name: 'decoration',
    type: 'select',
    label: 'Decoration (lines, tints, gradients)',
    defaultValue: 'auto',
    admin: {
      description:
        "Automatic keeps the block's built-in decorative lines / tints / gradients, recoloured to match its background. None hides them.",
    },
    options: [
      { label: 'Automatic (match the background)', value: 'auto' },
      { label: 'None (hide decorations)', value: 'none' },
    ],
  },
  {
    name: 'decorationColor',
    type: 'text',
    label: 'Decoration Color (custom hex)',
    validate: validateHex,
    admin: {
      description: 'Optional hex (e.g. #005432) for the decorative lines, tints and gradient glow. Empty = derived from the background.',
      condition: (_: any, s: any) => s?.decoration !== 'none',
    },
  },
  {
    name: 'fontStyle',
    type: 'select',
    label: 'Heading Font',
    options: [
      { label: 'Theme default', value: 'default' },
      { label: 'Bold condensed (USF signature)', value: 'condensed' },
      { label: 'Clean sans-serif', value: 'sans' },
      { label: 'Editorial serif', value: 'serif' },
    ],
  },
]

/**
 * Shared "Appearance" group. Field names stay top-level (flat) so the renderer reads
 * block.backgroundColor, block.backgroundColorCustom, block.textColor, ... via blockStyle().
 * `omit` removes fields a given block handles itself (e.g. heroes with their own image).
 */
export const appearance = (omit: string[] = []): Field[] => [
  {
    type: 'collapsible',
    label: 'Appearance (colors, background, font)',
    admin: { initCollapsed: true },
    fields: appearanceFields.filter((f) => !('name' in f) || !omit.includes((f as any).name)),
  },
]

export const styleFields: Field[] = appearance()

export const newTab: Field = { name: 'newTab', type: 'checkbox', label: 'Open in new tab' }

/** label + url + newTab row used in most link arrays. */
export const linkRow = (labelText = 'Label'): Field[] => [
  { name: 'label', type: 'text', required: true, label: labelText },
  { name: 'url', type: 'text', required: true, label: 'Link (URL or /path)' },
  newTab,
]
