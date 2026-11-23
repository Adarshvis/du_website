import type { GlobalConfig } from 'payload'
import { OX_MEDIA, oxColorField } from '../blocks/ox/shared'

export const OxHeader: GlobalConfig = {
  slug: 'ox-header',
  label: 'Template 2: Header & Menu',
  access: { read: () => true },
  admin: {
    group: 'Template 2',
    description: 'Header logo, styling, quick navigation, search panel and multi-level mega menu for Template 2 (proto-ox).',
  },
  fields: [
    {
      name: 'branding',
      type: 'group',
      label: 'Logo & Branding',
      fields: [
        {
          name: 'siteName',
          type: 'text',
          label: 'Site / Institution Name (alt text & fallback)',
          defaultValue: 'University Name',
          required: true,
        },
        {
          type: 'row',
          fields: [
            {
              name: 'logoReverse',
              type: 'upload',
              relationTo: OX_MEDIA,
              label: 'Outlined Logo (on dark / transparent header, .svg)',
              admin: { width: '50%', description: 'e.g. assets/images/logo-reverse.svg' },
            },
            {
              name: 'logoFilled',
              type: 'upload',
              relationTo: OX_MEDIA,
              label: 'Filled Navy Logo (on light header / print, .svg)',
              admin: { width: '50%', description: 'e.g. assets/images/logo.svg' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'logoWidth', type: 'number', label: 'Logo width (px)', defaultValue: 88, admin: { width: '33%', description: 'Leave at 88 to keep the logo’s original proportions (fit to header height).' } },
            { name: 'logoHeight', type: 'number', label: 'Logo height (px)', defaultValue: 88, admin: { width: '33%', description: 'Leave at 88 to keep the logo’s original proportions (fit to header height).' } },
            {
              name: 'logoPosition',
              type: 'select',
              label: 'Logo Position',
              defaultValue: 'left',
              options: [
                { label: 'Left (Default)', value: 'left' },
                { label: 'Center', value: 'center' },
                { label: 'Right', value: 'right' },
              ],
              admin: { width: '34%' },
            },
          ],
        },
      ],
    },
    {
      name: 'styling',
      type: 'group',
      label: 'Header Appearance & Colours',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'theme',
              type: 'select',
              label: 'Default Theme',
              defaultValue: 'dark',
              admin: { width: '34%' },
              options: [
                { label: 'Dark (.c-header data-theme="dark")', value: 'dark' },
                { label: 'Light (.c-header data-theme="light")', value: 'light' },
              ],
            },
            { name: 'overlayOnHero', type: 'checkbox', label: 'Overlay transparent header on Hero pages', defaultValue: true, admin: { width: '33%' } },
            { name: 'sticky', type: 'checkbox', label: 'Sticky header on scroll', defaultValue: true, admin: { width: '33%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            oxColorField('customBg', 'Custom Background Color', '50%'),
            oxColorField('customText', 'Custom Text Color', '50%'),
          ],
        },
      ],
    },
    {
      name: 'utilityLinks',
      type: 'array',
      label: 'Header Quick Links (pill nav next to logo)',
      admin: {
        description: 'Short list of links shown in the header pill (e.g. Admissions, News, Research).',
        initCollapsed: true,
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', required: true, label: 'Label', admin: { width: '45%' } },
            { name: 'url', type: 'text', required: true, label: 'URL', admin: { width: '40%' } },
            { name: 'newTab', type: 'checkbox', label: 'New tab', defaultValue: false, admin: { width: '15%' } },
          ],
        },
      ],
    },
    {
      name: 'searchPanel',
      type: 'group',
      label: 'Search Panel (.c-panel#site-search)',
      admin: {
        description: 'Full-screen slide-down search overlay triggered by the Search button.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'enabled', type: 'checkbox', label: 'Enable search panel', defaultValue: true, admin: { width: '50%' } },
            { name: 'toggleLabel', type: 'text', label: 'Toggle button label', defaultValue: 'Search', admin: { width: '50%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'heading', type: 'text', label: 'Panel Heading', defaultValue: 'Search University Name', admin: { width: '50%' } },
            { name: 'actionUrl', type: 'text', label: 'Form action URL', defaultValue: '/search', admin: { width: '50%' } },
          ],
        },
        {
          name: 'intro',
          type: 'textarea',
          label: 'Intro text',
          defaultValue: 'Search the whole website, or go straight to our undergraduate and graduate course listings.',
        },
        {
          type: 'row',
          fields: [
            { name: 'queryParam', type: 'text', label: 'Search input parameter name', defaultValue: 'q', admin: { width: '50%' } },
            { name: 'placeholder', type: 'text', label: 'Search input placeholder', defaultValue: 'Search', admin: { width: '50%' } },
          ],
        },
        {
          name: 'quickLinks',
          type: 'array',
          label: 'Quick jump links below input (e.g. "Undergraduate courses")',
          admin: { initCollapsed: true },
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'label', type: 'text', required: true, label: 'Label', admin: { width: '50%' } },
                { name: 'url', type: 'text', required: true, label: 'URL', admin: { width: '50%' } },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'megaMenu',
      type: 'group',
      label: 'Mega Menu Panel (.c-panel#site-menu)',
      admin: {
        description: 'Slide-out multi-level navigation panel triggered by the Menu button.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'enabled', type: 'checkbox', label: 'Enable menu panel', defaultValue: true, admin: { width: '50%' } },
            { name: 'toggleLabel', type: 'text', label: 'Toggle button label', defaultValue: 'Menu', admin: { width: '50%' } },
          ],
        },
        {
          name: 'items',
          type: 'array',
          label: 'Level 1 Menu Items (Root)',
          dbName: 'items',
          admin: { initCollapsed: true },
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'label', type: 'text', required: true, label: 'Section Label', admin: { width: '50%' } },
                { name: 'url', type: 'text', label: 'Direct URL (leave empty if opens submenu)', admin: { width: '50%' } },
              ],
            },
            {
              name: 'subItems',
              type: 'array',
              label: 'Level 2 Sub-items',
              dbName: 'ox_h_l2',
              admin: { initCollapsed: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', required: true, label: 'Sub-item Label', admin: { width: '50%' } },
                    { name: 'url', type: 'text', required: true, label: 'URL', admin: { width: '50%' } },
                  ],
                },
                {
                  name: 'sublinks',
                  type: 'array',
                  label: 'Level 3 Sub-items',
                  dbName: 'ox_h_l3',
                  admin: { initCollapsed: true },
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        { name: 'label', type: 'text', required: true, label: 'Link Label', admin: { width: '45%' } },
                        { name: 'url', type: 'text', required: true, label: 'URL', admin: { width: '40%' } },
                        { name: 'newTab', type: 'checkbox', label: 'New tab', defaultValue: false, admin: { width: '15%' } },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          name: 'promo',
          type: 'group',
          label: 'Featured Promo Card (right column of mega menu)',
          fields: [
            { name: 'enabled', type: 'checkbox', label: 'Show featured promo card', defaultValue: true },
            {
              name: 'image',
              type: 'upload',
              relationTo: OX_MEDIA,
              label: 'Promo image (1:1 square ratio)',
            },
            {
              name: 'heading',
              type: 'text',
              label: 'Promo headline',
              defaultValue: 'Campaign headline',
            },
            {
              name: 'text',
              type: 'textarea',
              label: 'Promo text',
              defaultValue: "Together we can turn today's biggest questions into tomorrow's breakthroughs.",
            },
            {
              type: 'row',
              fields: [
                { name: 'linkLabel', type: 'text', label: 'Button label', defaultValue: 'Explore the campaign', admin: { width: '50%' } },
                { name: 'linkUrl', type: 'text', label: 'Button URL', defaultValue: '/about', admin: { width: '50%' } },
              ],
            },
          ],
        },
      ],
    },
  ],
}
