import type { GlobalConfig } from 'payload'
import { duColorField } from '../blocks/du/shared'

export const DuThemeSettings: GlobalConfig = {
  slug: 'du-theme-settings',
  label: 'Template 5: Theme & Settings',
  access: { read: () => true },
  admin: {
    group: 'Template 5',
    description: 'Palette tokens and fonts for Template 5 (DU redesign). Leave a field empty to use the stylesheet default (docs/du-redesign/04-design-spec.md).',
  },
  fields: [
    {
      name: 'palette',
      type: 'group',
      label: 'Palette',
      admin: { description: 'DU purple + gold tokens. Empty = stylesheet default.' },
      fields: [
        {
          type: 'row',
          fields: [
            duColorField('purple700', 'Brand purple (links, buttons, active tabs) #652b7c', '33%'),
            duColorField('purple800', 'Headings #51216a', '33%'),
            duColorField('purple900', 'Dark bands / header pills #3e1952', '34%'),
          ],
        },
        {
          type: 'row',
          fields: [
            duColorField('purple950', 'Footer / overlays #291036', '33%'),
            duColorField('purple100', 'Soft panels #efe4f5', '33%'),
            duColorField('surface', 'Alt section background #f4f1f6', '34%'),
          ],
        },
        {
          type: 'row',
          fields: [
            duColorField('gold300', 'Accent (secondary buttons, stat numbers) #f5c84c', '33%'),
            duColorField('gold200', 'Date chips #fbe6a4', '33%'),
            duColorField('gold100', 'Highlights strip #fdf3d3', '34%'),
          ],
        },
        {
          type: 'row',
          fields: [
            duColorField('ink', 'Strongest text #1d1622', '33%'),
            duColorField('text', 'Body text #4a4352', '33%'),
            duColorField('line', 'Rules / borders #e3dce8', '34%'),
          ],
        },
      ],
    },
    {
      name: 'typography',
      type: 'group',
      label: 'Typography',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'headingFont',
              type: 'select',
              label: 'Heading font',
              defaultValue: 'newsreader',
              admin: { width: '50%' },
              options: [
                { label: 'Newsreader (DU default serif)', value: 'newsreader' },
                { label: 'Plus Jakarta Sans (alternative)', value: 'jakarta' },
                { label: 'Georgia', value: 'georgia' },
              ],
            },
            {
              name: 'bodyFont',
              type: 'select',
              label: 'Body font',
              defaultValue: 'dm-sans',
              admin: { width: '50%' },
              options: [
                { label: 'DM Sans (DU default)', value: 'dm-sans' },
                { label: 'Inter', value: 'inter' },
                { label: 'System Sans', value: 'system' },
              ],
            },
          ],
        },
        {
          name: 'sticky',
          type: 'select',
          label: 'Sticky purple nav behaviour',
          defaultValue: 'compact',
          options: [
            { label: 'Compact (emblem + search appear when stuck)', value: 'compact' },
            { label: 'Smart (hides on scroll down, shows on scroll up)', value: 'smart' },
            { label: 'Plain (stays in place)', value: 'plain' },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'heroStyle',
              type: 'select',
              label: 'Hero card style',
              defaultValue: 'photo',
              admin: { width: '50%' },
              options: [
                { label: 'Full-bleed photo (default)', value: 'photo' },
                { label: 'White frame', value: 'white' },
                { label: 'Tinted frame', value: 'tint' },
                { label: 'Classic', value: 'classic' },
              ],
            },
            {
              name: 'highlightsBarStyle',
              type: 'select',
              label: 'Highlights ticker bar style',
              defaultValue: 'white',
              admin: { width: '50%' },
              options: [
                { label: 'White (default)', value: 'white' },
                { label: 'Lavender', value: 'lavender' },
                { label: 'Gold', value: 'gold' },
                { label: 'Cream', value: 'cream' },
              ],
            },
          ],
        },
      ],
    },
  ],
}
