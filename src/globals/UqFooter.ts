import type { GlobalConfig } from 'payload'
import { UQ_MEDIA, uqColorField } from '../blocks/unique/shared'
import { osmFooterGroup } from './fields'

export const UqFooter: GlobalConfig = {
  slug: 'uq-footer',
  label: 'Template 4: Footer',
  access: { read: () => true },
  admin: {
    group: 'Template 4 — Unique',
    description: 'Footer logo, navigation columns, social links and copyright bar for Template 4.',
  },
  fields: [
    {
      name: 'branding',
      type: 'group',
      label: 'Logo & Branding',
      fields: [
        {
          name: 'logo',
          type: 'upload',
          relationTo: UQ_MEDIA,
          label: 'Footer Logo (.svg)',
          admin: { description: 'e.g. assets/images/logo.svg' },
        },
        {
          type: 'row',
          fields: [
            { name: 'logoAlt', type: 'text', label: 'Logo alt text', defaultValue: 'University Name — home', admin: { width: '34%' } },
            { name: 'logoUrl', type: 'text', label: 'Logo link URL', defaultValue: '/', admin: { width: '26%' } },
            {
              name: 'logoWidth',
              type: 'number',
              label: 'Width (px)',
              defaultValue: 132,
              admin: { width: '20%', description: 'Leave at 132 to keep natural dimensions.' },
            },
            {
              name: 'logoHeight',
              type: 'number',
              label: 'Height (px)',
              defaultValue: 132,
              admin: { width: '20%', description: 'Leave at 132 to keep natural dimensions.' },
            },
          ],
        },
        {
          name: 'logoSurface',
          type: 'select',
          label: 'Logo surface contrast',
          defaultValue: 'auto',
          admin: { description: 'Adds a clean light badge behind dark-ink logos when the footer background is dark.' },
          options: [
            { label: 'Auto (light badge for bridged dark logos)', value: 'auto' },
            { label: 'Always light badge', value: 'light' },
            { label: 'Transparent (no badge)', value: 'none' },
          ],
        },
      ],
    },
    {
      name: 'styling',
      type: 'group',
      label: 'Appearance & Colours',
      fields: [
        {
          name: 'theme',
          type: 'select',
          label: 'Footer Theme',
          defaultValue: 'dark',
          options: [
            { label: 'Light (.c-footer data-theme="light")', value: 'light' },
            { label: 'Dark (.c-footer data-theme="dark")', value: 'dark' },
          ],
        },
        {
          type: 'row',
          fields: [
            uqColorField('customBg', 'Custom Background Color', '50%'),
            uqColorField('customText', 'Custom Text Color', '50%'),
          ],
        },
        { name: 'stripe', type: 'checkbox', label: 'Show the colour stripe along the top edge', defaultValue: true },
      ],
    },
    {
      name: 'contact',
      type: 'group',
      label: 'Address & contact row',
      admin: { description: 'Identity row under the link columns: address, phone and a contact button (Template 3 idea).' },
      fields: [
        { name: 'address', type: 'textarea', label: 'Address' },
        {
          type: 'row',
          fields: [
            { name: 'phone', type: 'text', label: 'Phone', admin: { width: '34%' } },
            { name: 'linkLabel', type: 'text', label: 'Contact button text', defaultValue: 'Contact us', admin: { width: '33%' } },
            { name: 'linkUrl', type: 'text', label: 'Contact button URL', admin: { width: '33%' } },
          ],
        },
      ],
    },
    {
      name: 'columns',
      type: 'array',
      label: 'Navigation Link Columns (default: 3)',
      maxRows: 6,
      admin: { initCollapsed: true },
      fields: [
        { name: 'heading', type: 'text', required: true, label: 'Column Heading (e.g. "Information about")' },
        {
          name: 'links',
          type: 'array',
          label: 'Links',
          required: true,
          admin: { initCollapsed: true },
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
      ],
    },
    {
      name: 'social',
      type: 'group',
      label: 'Social Media ("Connect with us")',
      fields: [
        { name: 'title', type: 'text', label: 'Section heading', defaultValue: 'Connect with us' },
        {
          name: 'links',
          type: 'array',
          label: 'Social links',
          admin: { initCollapsed: true },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'platform',
                  type: 'select',
                  label: 'Platform (determines icon)',
                  required: true,
                  defaultValue: 'youtube',
                  admin: { width: '35%' },
                  options: [
                    { label: 'YouTube', value: 'youtube' },
                    { label: 'X (Twitter)', value: 'x' },
                    { label: 'Facebook', value: 'facebook' },
                    { label: 'TikTok', value: 'tiktok' },
                    { label: 'LinkedIn', value: 'linkedin' },
                    { label: 'Instagram', value: 'instagram' },
                    { label: 'Podcasts', value: 'podcast' },
                    { label: 'RSS feed', value: 'rss' },
                    { label: 'Website / Other', value: 'globe' },
                  ],
                },
                { name: 'label', type: 'text', required: true, label: 'Screen reader label (aria-label)', admin: { width: '35%' } },
                { name: 'url', type: 'text', required: true, label: 'Profile URL', admin: { width: '30%' } },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'bottomBar',
      type: 'group',
      label: 'Bottom Bar (.c-footer__bar)',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'copyrightText', type: 'text', label: 'Copyright organization name', defaultValue: 'University Name', admin: { width: '60%' } },
            { name: 'showDynamicYear', type: 'checkbox', label: 'Include dynamic current year', defaultValue: true, admin: { width: '40%' } },
          ],
        },
        {
          name: 'legalLinks',
          type: 'array',
          label: 'Legal links (e.g. Privacy policy, Accessibility)',
          admin: { initCollapsed: true },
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
      ],
    },
    osmFooterGroup(),
  ],
}
