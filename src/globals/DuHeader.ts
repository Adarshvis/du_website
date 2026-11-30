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
        { name: 'emblem', type: 'upload', relationTo: DU_MEDIA, label: 'Compact sticky emblem (square/round crest)' },
      ],
    },
    {
      name: 'utility',
      type: 'group',
      label: 'Utility bar (top row)',
      fields: [
        {
          name: 'recognitions',
          type: 'array',
          label: 'Recognition links (left of utility bar)',
          dbName: 'du_h_rec',
          admin: { initCollapsed: true, description: 'Dot-separated links on the left of the utility row (e.g. Institution of Eminence, NAAC).' },
          fields: [
            { type: 'row', fields: [
              { name: 'label', type: 'text', required: true, admin: { width: '55%' } },
              { name: 'url', type: 'text', required: true, admin: { width: '45%' } },
            ] },
          ],
        },
        {
          name: 'recruit',
          type: 'group',
          label: 'Recruitment / announcement (legacy fallback)',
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
        { name: 'quickLinksLabel', type: 'text', label: 'Mobile quick links button label', defaultValue: 'Quick links' },
        {
          name: 'homeLink',
          type: 'group',
          label: 'Utility home icon link',
          fields: [
            { name: 'label', type: 'text', label: 'Accessible label', defaultValue: 'Home' },
            { name: 'url', type: 'text', label: 'URL', defaultValue: '/' },
          ],
        },
        {
          name: 'srAccess',
          type: 'group',
          label: 'Screen reader access link',
          fields: [
            { name: 'label', type: 'text', label: 'Label', defaultValue: 'Screen reader access' },
            { name: 'url', type: 'text', label: 'URL', defaultValue: '/screen-reader-access' },
          ],
        },
        { name: 'englishLabel', type: 'text', label: 'English switcher label', defaultValue: 'English' },
        { name: 'hindiLabel', type: 'text', label: 'Hindi switcher label', defaultValue: 'हिंदी' },
        { name: 'hindiUrl', type: 'text', label: 'हिंदी (Hindi site) URL' },
      ],
    },
    {
      name: 'directories',
      type: 'array',
      label: 'Header directory panels (Colleges / Departments / Important Links)',
      dbName: 'du_h_dir',
      admin: { initCollapsed: true, description: 'Pills in the logo row that toggle multi-column panel drawers.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'panelId', type: 'text', required: true, label: 'Panel ID (e.g. p-colleges, p-depts, p-imp)', admin: { width: '35%' } },
            { name: 'buttonLabel', type: 'text', required: true, label: 'Button label', admin: { width: '35%' } },
            {
              name: 'columns',
              type: 'select',
              label: 'Grid columns',
              defaultValue: '4',
              admin: { width: '30%' },
              options: [
                { label: '4 columns (.panel__cols)', value: '4' },
                { label: '3 columns (.panel__cols--3)', value: '3' },
              ],
            },
          ],
        },
        { name: 'panelTitle', type: 'text', required: true, label: 'Panel heading' },
        {
          name: 'groups',
          type: 'array',
          label: 'Column groups',
          dbName: 'du_h_dirg',
          admin: { initCollapsed: true },
          fields: [
            { name: 'heading', type: 'text', required: true, label: 'Group heading' },
            {
              name: 'links',
              type: 'array',
              label: 'Links',
              dbName: 'du_h_dirl',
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
          // Buffalo-style mega panel (29 Nov 2026). Off = the small dropdown. On = a full-width panel under
          // the purple bar: headline, photo + intro, the "Dropdown groups" below as headed columns, an
          // optional side box and an optional "Also in …" strip.
          name: 'mega',
          type: 'group',
          label: 'Mega panel (full width)',
          admin: {
            description:
              'Turn on to open this menu as a full-width panel. Its columns are the "Dropdown groups" below (each group heading becomes a column heading). Leave off for the small dropdown.',
          },
          fields: [
            { name: 'enabled', type: 'checkbox', label: 'Show as mega panel', defaultValue: false },
            {
              type: 'row',
              admin: { condition: (_, s) => Boolean(s?.mega?.enabled) },
              fields: [
                { name: 'title', type: 'text', label: 'Headline', admin: { width: '50%' } },
                { name: 'image', type: 'upload', relationTo: 'du-media', label: 'Photo', admin: { width: '25%' } },
                { name: 'imageAlt', type: 'text', label: 'Photo alt text', admin: { width: '25%' } },
              ],
            },
            { name: 'intro', type: 'textarea', label: 'Intro (2–3 lines)', admin: { condition: (_, s) => Boolean(s?.mega?.enabled) } },
            {
              name: 'box',
              type: 'group',
              label: 'Side box (optional)',
              admin: { condition: (_, s) => Boolean(s?.mega?.enabled) },
              fields: [
                { name: 'heading', type: 'text', label: 'Box heading' },
                {
                  name: 'links',
                  type: 'array',
                  label: 'Box links',
                  dbName: 'du_h_navbx',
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
            {
              name: 'also',
              type: 'array',
              label: '"Also in …" strip links (optional)',
              dbName: 'du_h_navas',
              admin: { initCollapsed: true, condition: (_, s) => Boolean(s?.mega?.enabled) },
              fields: [
                { type: 'row', fields: [
                  { name: 'label', type: 'text', required: true, admin: { width: '55%' } },
                  { name: 'url', type: 'text', required: true, admin: { width: '45%' } },
                ] },
              ],
            },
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
