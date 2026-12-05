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

/** Configurable, toggleable OpenStreetMap footer embed shared by Templates 2-5. */
export const osmFooterGroup = (label = 'Footer Map (OpenStreetMap)'): Field => ({
  name: 'osm',
  type: 'group',
  label,
  fields: [
    {
      name: 'mode',
      type: 'select',
      label: 'Map Display',
      defaultValue: 'inherit',
      admin: {
        description:
          'Choose whether to inherit OpenStreetMap settings from Template 1 / fallback, configure a custom OpenStreetMap here, or disable the map in this footer.',
      },
      options: [
        { label: 'Inherit from Template 1 / fallback', value: 'inherit' },
        { label: 'OpenStreetMap (configure here)', value: 'openstreetmap' },
        { label: 'Disabled (hide map)', value: 'disabled' },
      ],
    },
    {
      name: 'title',
      type: 'text',
      label: 'Map Heading',
      defaultValue: 'Campus Location Map',
      admin: {
        condition: (_d, s) => s?.mode === 'openstreetmap',
        description: 'Heading shown above the interactive map.',
      },
    },
    {
      type: 'row',
      admin: { condition: (_d, s) => s?.mode === 'openstreetmap' },
      fields: [
        {
          name: 'lat',
          type: 'number',
          label: 'Latitude',
          defaultValue: 28.6889,
          min: -90,
          max: 90,
          admin: { width: '25%', step: 0.0001 },
        },
        {
          name: 'lng',
          type: 'number',
          label: 'Longitude',
          defaultValue: 77.209,
          min: -180,
          max: 180,
          admin: { width: '25%', step: 0.0001 },
        },
        {
          name: 'zoom',
          type: 'number',
          label: 'Zoom (1-19)',
          defaultValue: 15,
          min: 1,
          max: 19,
          admin: { width: '25%' },
        },
        {
          name: 'height',
          type: 'number',
          label: 'Height (px)',
          defaultValue: 300,
          min: 150,
          max: 600,
          admin: { width: '25%', step: 10 },
        },
      ],
    },
    {
      name: 'placeLabel',
      type: 'text',
      label: 'Tab label for the location above',
      defaultValue: 'North Campus',
      admin: {
        condition: (_d, s) => s?.mode === 'openstreetmap',
        description: 'Only shown when "More locations" has entries (the map then gets one tab per location).',
      },
    },
    {
      name: 'places',
      type: 'array',
      label: 'More locations (adds tabs to switch the map)',
      admin: { condition: (_d, s) => s?.mode === 'openstreetmap', initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', label: 'Tab label', required: true, admin: { width: '40%' } },
            { name: 'lat', type: 'number', label: 'Latitude', required: true, min: -90, max: 90, admin: { width: '30%', step: 0.0001 } },
            { name: 'lng', type: 'number', label: 'Longitude', required: true, min: -180, max: 180, admin: { width: '30%', step: 0.0001 } },
          ],
        },
      ],
    },
  ],
})

