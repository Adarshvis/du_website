import type { GlobalConfig } from 'payload'
import { osmFooterGroup } from './fields'
import { DU_MEDIA } from '../blocks/du/shared'
import { ICON_PICKER, withLucideOptions } from '../lib/lucideIcons'

export const DuFooter: GlobalConfig = {
  slug: 'du-footer',
  label: 'Template 5: Footer',
  access: { read: () => true },
  admin: {
    group: 'Template 5',
    description: 'Footer logo, contact block, navigation columns, social links and copyright bar for Template 5 (DU redesign).',
  },
  fields: [
    {
      name: 'branding',
      type: 'group',
      label: 'Logo & contact',
      fields: [
        { name: 'logo', type: 'upload', relationTo: DU_MEDIA, label: 'Footer logo' },
        { name: 'logoAlt', type: 'text', label: 'Logo alt text', defaultValue: 'University of Delhi — home' },
        {
          name: 'contacts',
          type: 'array',
          label: 'Contact rows',
          dbName: 'du_f_ct',
          admin: { initCollapsed: true },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'icon',
                  type: 'select',
                  label: 'Icon',
                  defaultValue: 'map-pin',
                  admin: { width: '25%', ...ICON_PICKER },
                  options: withLucideOptions([
                    { label: 'Address', value: 'map-pin' },
                    { label: 'Phone', value: 'phone' },
                    { label: 'Email', value: 'mail' },
                    { label: 'Website', value: 'globe' },
                  ]),
                },
                { name: 'title', type: 'text', label: 'Title (bold)', admin: { width: '35%' } },
                { name: 'text', type: 'text', label: 'Text', required: true, admin: { width: '40%' } },
              ],
            },
            { name: 'url', type: 'text', label: 'Link (optional)' },
          ],
        },
        {
          name: 'mapLink',
          type: 'group',
          label: 'Map link (under contacts)',
          fields: [
            { name: 'label', type: 'text', label: 'Label', defaultValue: 'DU map' },
            { name: 'url', type: 'text', label: 'URL' },
          ],
        },
      ],
    },
    {
      name: 'columns',
      type: 'array',
      label: 'Navigation columns',
      maxRows: 5,
      dbName: 'du_f_col',
      admin: { initCollapsed: true },
      fields: [
        { name: 'heading', type: 'text', required: true, label: 'Column heading' },
        {
          name: 'links',
          type: 'array',
          label: 'Links',
          dbName: 'du_f_coll',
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
      name: 'social',
      type: 'group',
      label: 'Social media',
      fields: [
        { name: 'title', type: 'text', label: 'Heading', defaultValue: 'Connect with us' },
        {
          name: 'links',
          type: 'array',
          label: 'Social links',
          dbName: 'du_f_soc',
          admin: { initCollapsed: true },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'platform',
                  type: 'select',
                  label: 'Platform',
                  required: true,
                  defaultValue: 'facebook',
                  admin: { width: '35%' },
                  options: [
                    { label: 'Facebook', value: 'facebook' },
                    { label: 'X (Twitter)', value: 'x' },
                    { label: 'Instagram', value: 'instagram' },
                    { label: 'YouTube', value: 'youtube' },
                    { label: 'LinkedIn', value: 'linkedin' },
                    { label: 'Website / Other', value: 'globe' },
                  ],
                },
                { name: 'label', type: 'text', required: true, label: 'aria-label', admin: { width: '35%' } },
                { name: 'url', type: 'text', required: true, label: 'URL', admin: { width: '30%' } },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'gov',
      type: 'group',
      label: 'Government of India links (one line above the bottom bar)',
      fields: [
        { name: 'title', type: 'text', label: 'Label', defaultValue: 'Government of India' },
        {
          name: 'links',
          type: 'array',
          label: 'Links',
          dbName: 'du_f_gov',
          admin: { initCollapsed: true },
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'label', type: 'text', required: true, admin: { width: '55%' } },
                { name: 'url', type: 'text', required: true, admin: { width: '45%' } },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'bottomBar',
      type: 'group',
      label: 'Bottom bar',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'copyrightText', type: 'text', label: 'Copyright name', defaultValue: 'University of Delhi', admin: { width: '60%' } },
            { name: 'showDynamicYear', type: 'checkbox', label: 'Include current year', defaultValue: true, admin: { width: '40%' } },
          ],
        },
        {
          name: 'legalLinks',
          type: 'array',
          label: 'Legal links',
          dbName: 'du_f_legal',
          admin: { initCollapsed: true },
          fields: [
            { type: 'row', fields: [
              { name: 'label', type: 'text', required: true, admin: { width: '55%' } },
              { name: 'url', type: 'text', required: true, admin: { width: '45%' } },
            ] },
          ],
        },
        {
          name: 'poweredBy',
          type: 'group',
          label: 'Powered by link',
          fields: [
            { name: 'label', type: 'text', label: 'Label', defaultValue: 'Samarth' },
            { name: 'url', type: 'text', label: 'URL' },
          ],
        },
        {
          name: 'maintainedBy',
          type: 'group',
          label: 'Maintained by link',
          fields: [
            { name: 'label', type: 'text', label: 'Label', defaultValue: 'DU Computer Centre' },
            { name: 'url', type: 'text', label: 'URL' },
          ],
        },
        { name: 'securityNote', type: 'text', label: 'Security note', defaultValue: 'Secured by OWASP' },
        {
          name: 'hindiDomains',
          type: 'array',
          label: 'Hindi domain links (center of bottom bar)',
          dbName: 'du_f_hi',
          admin: { initCollapsed: true },
          fields: [
            { type: 'row', fields: [
              { name: 'label', type: 'text', required: true, admin: { width: '55%' } },
              { name: 'url', type: 'text', required: true, admin: { width: '45%' } },
            ] },
          ],
        },
        {
          name: 'lastUpdated',
          type: 'text',
          label: 'Last updated text (fallback)',
          defaultValue: 'Last updated: Nov 2026',
          admin: { description: 'The footer now shows the date the site content last changed, worked out automatically. This text is used only if that date cannot be read.' },
        },
      ],
    },
    osmFooterGroup(),
  ],
}
