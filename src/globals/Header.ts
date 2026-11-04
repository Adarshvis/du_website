import type { GlobalConfig } from 'payload'
import { colorField, linkFields } from './fields'

export const Header: GlobalConfig = {
  slug: 'header',
  label: 'Header & Navigation',
  access: { read: () => true },
  fields: [
    { name: 'universityName', type: 'text', label: 'University Name (logo alt text)' },
    { name: 'anniversaryLogoTag', type: 'text', label: 'Logo Tag appended to alt text (e.g. 70 Est. 1956)' },
    { name: 'customLogo', type: 'upload', relationTo: 'media', label: 'Header Logo (falls back to Site Settings logo)' },
    { name: 'skipLinkText', type: 'text', label: 'Skip Link Text' },
    {
      type: 'collapsible',
      label: 'Utility Bar',
      fields: [
        { name: 'infoForLabel', type: 'text', label: '"Info For" Menu Label' },
        { name: 'quickAudienceLinks', type: 'array', label: 'Info For Links', fields: linkFields },
        { name: 'quickLinksLabel', type: 'text', label: '"Quick Links" Menu Label' },
        { name: 'quickLinks', type: 'array', label: 'Quick Links', fields: linkFields },
        { name: 'giveLabel', type: 'text', label: 'Give Link Label' },
        { name: 'giveUrl', type: 'text', label: 'Give Link URL' },
        { name: 'searchActionUrl', type: 'text', label: 'Search Form Action URL' },
        { name: 'searchQueryParam', type: 'text', label: 'Search Query Parameter Name (e.g. q)' },
        { name: 'searchPlaceholder', type: 'text', label: 'Search Placeholder' },
        {
          name: 'ctaButtons',
          type: 'array',
          label: 'Header Action Buttons',
          fields: [
            ...linkFields,
            {
              name: 'variant',
              type: 'select',
              defaultValue: 'primary',
              options: [
                { label: 'Primary (Green)', value: 'primary' },
                { label: 'Secondary (Gold/Outline)', value: 'secondary' },
              ],
            },
            {
              name: 'icon',
              type: 'select',
              defaultValue: 'none',
              options: [
                { label: 'None', value: 'none' },
                { label: 'Lock', value: 'lock' },
                { label: 'Chevron', value: 'chevron' },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'mainNavItems',
      type: 'array',
      label: 'Primary Navigation (mega menu)',
      fields: [
        ...linkFields,
        { name: 'subItems', type: 'array', label: 'Dropdown Links', fields: linkFields },
      ],
    },
    colorField('backgroundColor', 'Top Bar Background Color'),
    colorField('textColor', 'Nav / Utility Text Color'),
  ],
}
