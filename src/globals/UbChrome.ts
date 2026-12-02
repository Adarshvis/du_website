/**
 * Template 3 (Buffalo-style) globals: header & menu, footer, theme. Empty content is filled from the
 * Template 2 / Template 1 globals at render time (src/lib/bridge/globals.ts → ub*WithFallback).
 */
import type { ArrayField, Field, GlobalConfig } from 'payload'
import { linkSubFields, oxColorField, subTable } from '../blocks/ox/shared'
import { UB_MEDIA } from '../blocks/ub'
import { osmFooterGroup } from './fields'

const G = 'Template 3'
const img = (name: string, label: string, extra: Record<string, unknown> = {}): Field =>
  ({ name, type: 'upload', relationTo: UB_MEDIA, label, ...extra }) as unknown as Field
const links = (name: string, label: string, db: string, maxRows?: number): ArrayField => ({
  name,
  type: 'array',
  label,
  maxRows,
  dbName: subTable(db),
  admin: { initCollapsed: true },
  fields: linkSubFields({ required: true }),
})

export const UbHeader: GlobalConfig = {
  slug: 'ub-header',
  label: 'Template 3 Header & Menu',
  admin: { group: G },
  access: { read: () => true },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'siteName', type: 'text', label: 'Site name (logo tab)', defaultValue: 'University Name', admin: { width: '50%' } },
        { name: 'tagline', type: 'text', label: 'Tagline (small line in the logo tab)', defaultValue: 'A Research University', admin: { width: '50%' } },
      ],
    },
    img('logo', 'Logo mark (optional — replaces the default mark above the name)'),
    {
      name: 'nav',
      type: 'array',
      label: 'Main menu (each item opens a mega panel)',
      maxRows: 7,
      dbName: subTable('nav'),
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', required: true, label: 'Label', admin: { width: '40%' } },
            { name: 'url', type: 'text', label: 'URL', admin: { width: '60%' } },
          ],
        },
        { name: 'headline', type: 'text', label: 'Panel headline (empty = plain link, no panel)' },
        img('image', 'Panel image'),
        { name: 'intro', type: 'textarea', label: 'Panel intro text' },
        {
          name: 'groups',
          type: 'array',
          label: 'Link groups (columns)',
          maxRows: 4,
          dbName: subTable('grp'),
          fields: [
            { name: 'title', type: 'text', label: 'Group title' },
            links('links', 'Links', 'gl'),
            {
              name: 'button',
              type: 'group',
              label: 'Red button under the links (optional)',
              fields: [
                { name: 'label', type: 'text', label: 'Button label' },
                { name: 'url', type: 'text', label: 'Button URL' },
              ],
            },
          ],
        },
        links('more', '"You may also be interested in" links', 'more', 6),
      ],
    },
    {
      name: 'infoFor',
      type: 'group',
      label: '"Info for" audience menu',
      fields: [{ name: 'label', type: 'text', defaultValue: 'Info for' }, links('links', 'Links', 'info', 10)],
    },
    links('ctas', 'Red buttons (Apply, Give …)', 'ctas', 3),
    {
      name: 'search',
      type: 'group',
      label: 'Search',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'actionUrl', type: 'text', label: 'Search page URL', defaultValue: '/search', admin: { width: '50%' } },
            { name: 'param', type: 'text', label: 'Query parameter', defaultValue: 'q', admin: { width: '50%' } },
          ],
        },
      ],
    },
  ],
}

export const UB_SOCIAL = ['facebook', 'instagram', 'linkedin', 'tiktok', 'x', 'youtube'] as const

export const UbFooter: GlobalConfig = {
  slug: 'ub-footer',
  label: 'Template 3 Footer',
  admin: { group: G },
  access: { read: () => true },
  fields: [
    {
      type: 'row',
      fields: [
        img('logo', 'Footer logo (optional; inherits site logo)', { admin: { width: '65%' } }),
        {
          name: 'logoSurface',
          type: 'select',
          label: 'Logo background plate',
          defaultValue: 'auto',
          admin: { width: '35%' },
          options: [
            { label: 'Auto (plate for bridged light logos)', value: 'auto' },
            { label: 'None', value: 'none' },
            { label: 'White badge', value: 'light' },
          ],
        },
      ],
    },
    {
      name: 'columns',
      type: 'array',
      label: 'Link columns (yellow headings; up to 6 columns)',
      maxRows: 6,
      dbName: subTable('cols'),
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'groups',
          type: 'array',
          label: 'Groups',
          dbName: subTable('grp'),
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'heading', type: 'text', label: 'Heading', admin: { width: '50%' } },
                { name: 'url', type: 'text', label: 'Heading link', admin: { width: '50%' } },
              ],
            },
            links('links', 'Links', 'fl'),
          ],
        },
      ],
    },
    {
      name: 'social',
      type: 'group',
      label: 'Social media',
      fields: [
        { name: 'heading', type: 'text', label: 'Heading', defaultValue: 'Social Media' },
        {
          name: 'links',
          type: 'array',
          label: 'Accounts',
          dbName: subTable('soc'),
          fields: [
            { name: 'network', type: 'select', required: true, options: UB_SOCIAL.map((v) => ({ value: v, label: v })) },
            { name: 'url', type: 'text', required: true },
          ],
        },
      ],
    },
    {
      name: 'map',
      type: 'group',
      label: 'Map / feature column',
      fields: [{ name: 'heading', type: 'text', defaultValue: 'Maps and Directions' }, img('image', 'Map image'), { name: 'url', type: 'text', label: 'Link' }],
    },
    {
      name: 'extra',
      type: 'group',
      label: 'Last column (buttons)',
      fields: [{ name: 'heading', type: 'text' }, links('links', 'Buttons', 'xb', 4)],
    },
    {
      type: 'row',
      fields: [
        { name: 'address', type: 'text', label: 'Address', admin: { width: '50%' } },
        { name: 'phone', type: 'text', label: 'Phone', admin: { width: '50%' } },
      ],
    },
    { name: 'contact', type: 'group', label: 'Red contact button', interfaceName: 'UbLink', fields: linkSubFields() },
    { name: 'copyright', type: 'text', label: 'Copyright holder', defaultValue: 'University Name' },
    links('legal', 'Legal links', 'legal', 6),
    osmFooterGroup(),
  ],
}

export const UB_FONTS = {
  figtree: { label: 'Figtree + Literata (default)', sans: 'Figtree', serif: 'Literata' },
  outfit: { label: 'Outfit + Source Serif 4', sans: 'Outfit', serif: 'Source Serif 4' },
  dmsans: { label: 'DM Sans + Merriweather', sans: 'DM Sans', serif: 'Merriweather' },
} as const

export const UbThemeSettings: GlobalConfig = {
  slug: 'ub-theme-settings',
  label: 'Template 3 Theme',
  admin: { group: G },
  access: { read: () => true },
  fields: [
    { name: 'fonts', type: 'select', label: 'Fonts', defaultValue: 'figtree', options: Object.entries(UB_FONTS).map(([value, f]) => ({ value, label: f.label })) },
    {
      type: 'row',
      fields: [
        oxColorField('blue', 'Primary blue (#005BBB)', '33%'),
        oxColorField('navy', 'Navy (#002F56)', '33%'),
        oxColorField('sky', 'Sky (#2F9FD0)', '33%'),
      ],
    },
    {
      type: 'row',
      fields: [
        oxColorField('gold', 'Gold (#FFD86C)', '33%'),
        oxColorField('red', 'Red (#DA3C28)', '33%'),
        oxColorField('green', 'Green (#427D10)', '33%'),
      ],
    },
  ],
}
