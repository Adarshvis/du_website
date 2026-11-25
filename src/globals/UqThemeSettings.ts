import type { GlobalConfig } from 'payload'
import { UQ_MEDIA, uqColorField } from '../blocks/unique/shared'

export const UqThemeSettings: GlobalConfig = {
  slug: 'uq-theme-settings',
  label: 'Template 4: Theme & Settings',
  access: { read: () => true },
  admin: {
    group: 'Template 4 — Unique',
    description: 'Theme tokens, fonts and feedback widget for Template 4 (Unique).',
  },
  fields: [
    {
      name: 'palette',
      type: 'group',
      label: 'Palette & Colours',
      admin: {
        description: 'Raw palette tokens for Template 4. Leave any field empty to use the stylesheet defaults.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            uqColorField('navy950', 'Dark Surface / Navy 950 (#002147)', '33%'),
            uqColorField('navy900', 'Dark Border / Navy 900 (#0050b3)', '33%'),
            uqColorField('cyan400', 'Highlight / Cyan 400 (#26d2ff)', '34%'),
          ],
        },
        {
          type: 'row',
          fields: [
            uqColorField('azure800', 'Accent / Azure 800 (#1d42a6)', '33%'),
            uqColorField('sky100', 'Sky Surface / Sky 100 (#e0edf9)', '33%'),
            uqColorField('offwhite100', 'Page Grey Background (#f2f0f0)', '34%'),
          ],
        },
        {
          type: 'row',
          fields: [
            uqColorField('ash600', 'Light Body Text / Ash 600 (#61615f)', '33%'),
            uqColorField('yellow300', 'Date/Meta Badge Bg (#f2d25e)', '33%'),
            uqColorField('teal800', 'Date/Meta Badge Text (#15616d)', '34%'),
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
            uqColorField('surfaceLight', 'Light Surface (--surface)', '50%'),
            uqColorField('surfaceDark', 'Dark Surface (--surface)', '50%'),
          ],
        },
        {
          type: 'row',
          fields: [
            uqColorField('headingLight', 'Light Heading (--heading)', '50%'),
            uqColorField('headingDark', 'Dark Heading (--heading)', '50%'),
          ],
        },
        {
          type: 'row',
          fields: [
            uqColorField('textLight', 'Light Body Text (--text)', '50%'),
            uqColorField('textDark', 'Dark Body Text (--text)', '50%'),
          ],
        },
        {
          type: 'row',
          fields: [
            uqColorField('linkUnderline', 'Link Underline (--link-underline)', '50%'),
            uqColorField('btnPrimaryBg', 'Primary Button Background', '50%'),
          ],
        },
      ],
    },
    {
      name: 'typography',
      type: 'group',
      label: 'Typography & Fonts',
      admin: {
        description: 'Body and heading font choices for Template 4.',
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
                { label: 'Open Sans (Template 4 default, self-hosted)', value: 'dm-sans' },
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
                { label: 'Barlow Condensed (Template 4 default, self-hosted)', value: 'source-serif-4' },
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
              admin: { width: '50%', description: 'Leave at 350 for the default (Barlow Condensed semi-bold, 600). Any other value overrides it.' },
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
  ],
}
