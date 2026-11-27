import type { GlobalConfig } from 'payload'
import { DU_MEDIA } from '../blocks/du/shared'

export const DuHeader: GlobalConfig = {
  slug: 'du-header',
  label: 'Template 5: Header & Menu',
  access: { read: () => true },
  admin: {
    group: 'Template 5',
    description: 'Utility bar, logo row, purple navigation row, mega menu and highlights ticker for Template 5 (DU redesign).',
  },
  fields: [
    {
      name: 'branding',
      type: 'group',
      label: 'Logo & Branding',
      fields: [
        { name: 'siteName', type: 'text', label: 'Site / Institution name', defaultValue: 'University of Delhi', required: true },
        { name: 'logo', type: 'upload', relationTo: DU_MEDIA, label: 'Logo (on white)' },
      ],
    },
    {
      name: 'utility',
      type: 'group',
      label: 'Utility bar (top row)',
      fields: [
        {
          name: 'recruit',
          type: 'group',
          label: 'Recruitment / announcement (left)',
          fields: [
            { name: 'label', type: 'text', label: 'Label (e.g. "Recruitments")' },
            { name: 'url', type: 'text', label: 'URL' },
          ],
        },
        {
          name: 'quickLinks',
          type: 'array',
          label: 'Quick links',
          dbName: 'du_h_ql',
          admin: { initCollapsed: true, description: 'Shown inline on desktop and under "Quick links" on mobile.' },
          fields: [
            { type: 'row', fields: [
              { name: 'label', type: 'text', required: true, admin: { width: '55%' } },
              { name: 'url', type: 'text', required: true, admin: { width: '45%' } },
            ] },
          ],
        },
        { name: 'hindiUrl', type: 'text', label: 'हिंदी (Hindi site) URL' },
      ],
    },
    {
      name: 'search',
      type: 'group',
      label: 'Header search',
      fields: [
        { name: 'placeholder', type: 'text', label: 'Placeholder', defaultValue: 'Search' },
        { name: 'action', type: 'text', label: 'Form action URL', defaultValue: '/search' },
      ],
    },
    {
      name: 'cta',
      type: 'group',
      label: 'Apply / primary CTA (gold button)',
      fields: [
        { name: 'label', type: 'text', label: 'Label', defaultValue: 'Apply now' },
        { name: 'url', type: 'text', label: 'URL', defaultValue: 'https://admission.uod.ac.in/' },
      ],
    },
    {
      name: 'nav',
      type: 'array',
      label: 'Primary navigation (purple row)',
      dbName: 'du_h_nav',
      admin: { initCollapsed: true, description: 'Top-level items. Add groups + links to make an item a dropdown.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', required: true, label: 'Label', admin: { width: '45%' } },
            { name: 'url', type: 'text', label: 'Direct URL (empty = dropdown)', admin: { width: '45%' } },
            { name: 'alignRight', type: 'checkbox', label: 'Align panel right', defaultValue: false, admin: { width: '10%' } },
          ],
        },
        {
          name: 'groups',
          type: 'array',
          label: 'Dropdown groups',
          dbName: 'du_h_navg',
          admin: { initCollapsed: true },
          fields: [
            { name: 'heading', type: 'text', label: 'Group heading (optional)' },
            {
              name: 'links',
              type: 'array',
              label: 'Links',
              dbName: 'du_h_navl',
              admin: { initCollapsed: true },
              fields: [
                { type: 'row', fields: [
                  { name: 'label', type: 'text', required: true, admin: { width: '55%' } },
                  { name: 'url', type: 'text', required: true, admin: { width: '45%' } },
                ] },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'highlights',
      type: 'group',
      label: 'Highlights ticker (running strip)',
      fields: [
        { name: 'enabled', type: 'checkbox', label: 'Show highlights strip', defaultValue: true },
        { name: 'label', type: 'text', label: 'Strip label', defaultValue: 'Highlights' },
        {
          name: 'items',
          type: 'array',
          label: 'Highlight items',
          dbName: 'du_h_hl',
          admin: { initCollapsed: true },
          fields: [
            { type: 'row', fields: [
              { name: 'label', type: 'text', required: true, admin: { width: '50%' } },
              { name: 'url', type: 'text', admin: { width: '35%' } },
              { name: 'urgent', type: 'checkbox', label: 'Urgent', admin: { width: '15%' } },
            ] },
          ],
        },
      ],
    },
  ],
}
