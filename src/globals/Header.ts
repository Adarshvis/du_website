import type { GlobalConfig } from 'payload'
import { colorField, linkFields } from './fields'

export const gradientDirections = [
  { label: 'Top → bottom', value: 'down' },
  { label: 'Left → right', value: 'right' },
  { label: 'Right → left', value: 'left' },
  { label: 'Diagonal ↘', value: 'diagonal' },
]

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
    {
      type: 'collapsible',
      label: 'Header Colors — Home page (over the hero)',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'overlayStyle',
          type: 'select',
          label: 'Background style',
          defaultValue: 'gradient',
          options: [
            { label: 'Gradient (default — fades into the hero)', value: 'gradient' },
            { label: 'Solid color', value: 'solid' },
            { label: 'None (fully transparent)', value: 'none' },
          ],
        },
        {
          type: 'row',
          fields: [
            colorField('overlayColor', 'Color (gradient start)', (_, s) => s?.overlayStyle !== 'none'),
            colorField(
              'overlayColorEnd',
              'Gradient end color (empty = fade to transparent)',
              (_, s) => (s?.overlayStyle || 'gradient') === 'gradient',
            ),
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'overlayOpacity',
              type: 'number',
              label: 'Opacity (%)',
              defaultValue: 75,
              min: 0,
              max: 100,
              admin: { condition: (_, s) => s?.overlayStyle !== 'none' },
            },
            {
              name: 'overlayDirection',
              type: 'select',
              label: 'Gradient direction',
              defaultValue: 'down',
              options: gradientDirections,
              admin: { condition: (_, s) => (s?.overlayStyle || 'gradient') === 'gradient' },
            },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Header Colors — Other pages',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'pageHeaderStyle',
          type: 'select',
          label: 'Top bar style',
          defaultValue: 'solid',
          options: [
            { label: 'Solid color (default)', value: 'solid' },
            { label: 'Gradient', value: 'gradient' },
          ],
        },
        {
          type: 'row',
          fields: [
            colorField('backgroundColor', 'Top bar color (gradient start)'),
            colorField(
              'backgroundColorEnd',
              'Gradient end color',
              (_, s) => s?.pageHeaderStyle === 'gradient',
            ),
          ],
        },
        {
          name: 'pageGradientDirection',
          type: 'select',
          label: 'Gradient direction',
          defaultValue: 'right',
          options: gradientDirections,
          admin: { condition: (_, s) => s?.pageHeaderStyle === 'gradient' },
        },
        {
          type: 'row',
          fields: [
            colorField('navBackgroundColor', 'Menu bar background (desktop row under the top bar)'),
            colorField('navTextColor', 'Menu bar text color'),
          ],
        },
      ],
    },
    colorField('textColor', 'Utility links text color (Info For, Quick Links, Give) + home menu text'),
  ],
}
