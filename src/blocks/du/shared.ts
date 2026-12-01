/**
 * Template 5 (du, "Delhi University redesign") — shared field factories.
 *
 * The du template is built on the Template 2 (ox) foundation (docs/du-redesign/04-design-spec.md):
 * the same fluid-type + token discipline, re-themed with the DU purple/gold palette and the
 * bespoke home sections from the sign-off mock-up (docs/du-redesign/mockup/). Markup emitted by the
 * du components matches the design stylesheet at /public/du-assets/css/du.css.
 *
 * Images upload to the dedicated `du-media` collection. Postgres names tables/enums after the
 * field path (max 63 chars), so nested arrays always set a short dbName via `subTable`.
 */
import type { ArrayField, Field, GroupField } from 'payload'
import { COLOR_PICKER } from '../../globals/fields'

export const DU_MEDIA = 'du-media' as const

/** `<parent table>_<suffix>` for a nested array (mirrors blocks/ox/shared.ts). */
export const subTable = (suffix: string) => ({ tableName }: { tableName?: string }) => `${tableName}_${suffix}`

/** Upload to the Template-5 media library. */
export const duImage = (name: string, label: string, extra: Record<string, unknown> = {}): Field =>
  ({ name, type: 'upload', relationTo: DU_MEDIA, label, ...extra } as unknown as Field)

/** Optional hex colour field with validation (empty = stylesheet default). */
export const duColorField = (name: string, label: string, width?: string): Field =>
  ({
    name,
    type: 'text',
    label,
    admin: {
      description: 'Pick a colour or paste a hex value. Leave empty for the DU default.',
      ...(width ? { width } : {}),
      ...COLOR_PICKER,
    },
    validate: (v: unknown) =>
      !v || (typeof v === 'string' && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(v))
        ? true
        : 'Must be a hex color like #652b7c or #fff',
  } as Field)

/** label + url + newTab. The renderer skips links without a url. */
export const duLinkSubFields = (required = false): Field[] => [
  { name: 'label', type: 'text', label: 'Label', required },
  { name: 'url', type: 'text', label: 'URL', required, admin: { description: 'Internal path (/admissions) or full URL.' } },
  { name: 'newTab', type: 'checkbox', label: 'Open in new tab', defaultValue: false },
]

/** A single optional link stored as a group (`<name>.label/url/newTab`). */
export const duLinkGroup = (name: string, label: string, description?: string): GroupField => ({
  name,
  type: 'group',
  label,
  interfaceName: 'DuLink',
  admin: { description },
  fields: duLinkSubFields(false),
})

/** Array of links (label/url/newTab). */
export const duLinksArray = (
  name: string,
  label: string,
  opts: { dbName?: string; description?: string; maxRows?: number } = {},
): ArrayField => ({
  name,
  type: 'array',
  label,
  dbName: opts.dbName ? subTable(opts.dbName) : undefined,
  maxRows: opts.maxRows,
  admin: { description: opts.description, initCollapsed: true },
  fields: duLinkSubFields(true),
})

/**
 * Section wrapper options shared by every du block: tint band, flush spacing and an optional
 * in-page anchor id. (`<section class="section[ section--tint]">`.)
 */
export const duSectionGroup = (): GroupField => ({
  name: 'sec',
  type: 'group',
  label: 'Section appearance',
  interfaceName: 'DuSection',
  admin: { description: 'Background band and anchor of the <section> wrapper.' },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'band',
          type: 'select',
          label: 'Background band',
          defaultValue: 'white',
          admin: { width: '50%' },
          options: [
            { label: 'White (default)', value: 'white' },
            { label: 'Tint (lavender, .section--tint)', value: 'tint' },
          ],
        },
        {
          name: 'anchor',
          type: 'text',
          label: 'Anchor id (optional)',
          admin: { width: '50%', description: 'For in-page links, e.g. "notices" → #notices.' },
          validate: (v: unknown) =>
            !v || (typeof v === 'string' && /^[A-Za-z][\w-]*$/.test(v)) ? true : 'Start with a letter; letters, digits, - or _',
        },
      ],
    },
  ],
})

/** Optional `.section__head` (h2 + right-aligned link). Empty title = no head. */
export const duSectionHead = (): GroupField => ({
  name: 'head',
  type: 'group',
  label: 'Section heading',
  interfaceName: 'DuSectionHead',
  admin: { description: 'Optional heading row above the block. Leave the title empty for none.' },
  fields: [
    { name: 'title', type: 'text', label: 'Heading (h2)' },
    { name: 'highlight', type: 'text', label: 'Grey highlight suffix (e.g. a count)', admin: { description: 'Rendered small and muted after the heading.' } },
    { name: 'subtitle', type: 'text', label: 'Subtitle (optional, .section__sub)' },
    {
      type: 'row',
      fields: [
        {
          name: 'linkStyle',
          type: 'select',
          label: 'Link style',
          defaultValue: 'outline',
          admin: { width: '35%' },
          options: [
            { label: 'Outline button (.btn--outline)', value: 'outline' },
            { label: 'Text link (.textlink)', value: 'textlink' },
          ],
        },
        { ...duLinkGroup('link', 'Right-aligned link (optional)'), admin: { width: '65%' } },
      ],
    },
  ],
})

/** Standard du block layout: a Content tab + a Section-heading tab + an Appearance tab. */
export const duBlockFields = (content: Field[], opts: { head?: boolean } = {}): Field[] => [
  {
    type: 'tabs',
    tabs: [
      { label: 'Content', fields: content },
      ...(opts.head === false ? [] : [{ label: 'Section heading', fields: [duSectionHead()] }]),
      { label: 'Appearance', fields: [duSectionGroup()] },
    ],
  },
]
