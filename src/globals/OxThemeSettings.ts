import type { GlobalConfig } from 'payload'
import { OX_MEDIA, oxColorField } from '../blocks/ox/shared'

export const OxThemeSettings: GlobalConfig = {
  slug: 'ox-theme-settings',
  label: 'Template 2: Theme & Settings',
  access: { read: () => true },
  admin: {
    group: 'Template 2',
    description: 'Theme tokens, fonts, feedback widget and watermark for Template 2 (Oxford-style / proto-ox).',
  },
  fields: [
    {
      name: 'palette',
      type: 'group',
      label: 'Palette & Colours',
      admin: {
        description: 'Raw palette tokens for Template 2. Leave any field empty to use the stylesheet defaults.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            oxColorField('navy950', 'Dark Surface / Navy 950 (#002147)', '33%'),
            oxColorField('navy900', 'Dark Border / Navy 900 (#0050b3)', '33%'),
            oxColorField('cyan400', 'Highlight / Cyan 400 (#26d2ff)', '34%'),
          ],
        },
        {
          type: 'row',
          fields: [
            oxColorField('azure800', 'Accent / Azure 800 (#1d42a6)', '33%'),
            oxColorField('sky100', 'Sky Surface / Sky 100 (#e0edf9)', '33%'),
            oxColorField('offwhite100', 'Page Grey Background (#f2f0f0)', '34%'),
          ],
        },
        {
          type: 'row',
          fields: [
            oxColorField('ash600', 'Light Body Text / Ash 600 (#61615f)', '33%'),
            oxColorField('yellow300', 'Date/Meta Badge Bg (#f2d25e)', '33%'),
            oxColorField('teal800', 'Date/Meta Badge Text (#15616d)', '34%'),
          ],
        },
      ],
    },
    {
      name: 'roles',
      type: 'group',
      label: 'Role Overrides',
      admin: {
        description: 'CSS custom property role overrides. Leave empty to inherit from palette tokens above.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            oxColorField('surfaceLight', 'Light Surface (--surface)', '50%'),
            oxColorField('surfaceDark', 'Dark Surface (--surface)', '50%'),
          ],
        },
        {
          type: 'row',
          fields: [
            oxColorField('headingLight', 'Light Heading (--heading)', '50%'),
            oxColorField('headingDark', 'Dark Heading (--heading)', '50%'),
          ],
        },
        {
          type: 'row',
          fields: [
            oxColorField('textLight', 'Light Body Text (--text)', '50%'),
            oxColorField('textDark', 'Dark Body Text (--text)', '50%'),
          ],
        },
        {
          type: 'row',
          fields: [
            oxColorField('linkUnderline', 'Link Underline (--link-underline)', '50%'),
            oxColorField('btnPrimaryBg', 'Primary Button Background', '50%'),
          ],
        },
      ],
    },
    {
      name: 'typography',
      type: 'group',
      label: 'Typography & Fonts',
      admin: {
        description: 'Body and heading font choices for Template 2.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'bodyFont',
              type: 'select',
              label: 'Body Font Family',
              defaultValue: 'dm-sans',
              admin: { width: '50%' },
              options: [
                { label: 'DM Sans (proto-ox default)', value: 'dm-sans' },
                { label: 'Inter', value: 'inter' },
                { label: 'Roboto', value: 'roboto' },
                { label: 'Open Sans', value: 'open-sans' },
                { label: 'System Sans', value: 'system' },
              ],
            },
            {
              name: 'headingFont',
              type: 'select',
              label: 'Heading Font Family',
              defaultValue: 'source-serif-4',
              admin: { width: '50%' },
              options: [
                { label: 'Source Serif 4 (proto-ox editorial serif)', value: 'source-serif-4' },
                { label: 'Merriweather', value: 'merriweather' },
                { label: 'Playfair Display', value: 'playfair' },
                { label: 'Georgia', value: 'georgia' },
                { label: 'System Serif', value: 'system-serif' },
              ],
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'headingWeight',
              type: 'number',
              label: 'Heading Weight (--fw-heading)',
              defaultValue: 350,
              min: 300,
              max: 800,
              admin: { width: '50%', description: 'proto-ox uses 350 for light editorial serif headings.' },
            },
            {
              name: 'baseFontSize',
              type: 'number',
              label: 'Base Font Size (px)',
              defaultValue: 16,
              min: 12,
              max: 24,
              admin: { width: '50%' },
            },
          ],
        },
      ],
    },
    {
      name: 'feedback',
      type: 'group',
      label: 'Feedback Widget ("Was this page helpful?")',
      admin: {
        description: 'Configurable interactive feedback banner displayed right before the footer on interior pages.',
      },
      fields: [
        { name: 'enabled', type: 'checkbox', label: 'Enable feedback banner on interior pages', defaultValue: true },
        {
          type: 'row',
          fields: [
            { name: 'heading', type: 'text', label: 'Heading', defaultValue: 'Was this page helpful?', admin: { width: '34%' } },
            { name: 'yesLabel', type: 'text', label: '"Yes" button label', defaultValue: 'Yes, it was', admin: { width: '33%' } },
            { name: 'noLabel', type: 'text', label: '"No" button label', defaultValue: "No, it wasn't", admin: { width: '33%' } },
          ],
        },
        {
          name: 'thanksMessage',
          type: 'text',
          label: 'Thank you message',
          defaultValue: 'Thank you — your feedback helps us improve this website.',
        },
      ],
    },
    {
      name: 'watermark',
      type: 'group',
      label: 'Decorative Crest Watermark',
      admin: {
        description: 'Fixed decorative crest shown behind page content on grey backgrounds (.c-watermark--page).',
      },
      fields: [
        { name: 'enabled', type: 'checkbox', label: 'Show crest watermark behind page content', defaultValue: true },
        {
          name: 'customImage',
          type: 'upload',
          relationTo: OX_MEDIA,
          label: 'Custom watermark image / SVG (leave empty to use default crest)',
        },
        {
          name: 'opacity',
          type: 'number',
          label: 'Watermark opacity (%)',
          defaultValue: 100,
          min: 0,
          max: 100,
          admin: { step: 5 },
        },
      ],
    },
  ],
}
