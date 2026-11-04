import type { GlobalConfig } from 'payload'
import { FONTS, THEME_ROLES, themeColorFields } from './palette'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings & SEO',
  access: { read: () => true },
  fields: [
    { name: 'siteTitle', type: 'text', label: 'Default Site Title' },
    { name: 'metaDescription', type: 'textarea', label: 'Default Meta Description' },
    { name: 'keywords', type: 'text', label: 'Meta Keywords' },
    { name: 'ogImage', type: 'upload', relationTo: 'media', label: 'Default Social Share (OG) Image' },
    { name: 'favicon', type: 'upload', relationTo: 'media', label: 'Favicon' },
    { name: 'logo', type: 'upload', relationTo: 'media', label: 'Site Logo (header, unless Header overrides)' },
    {
      name: 'newsListing',
      type: 'group',
      label: 'News Listing Page (/news)',
      fields: [
        { name: 'heading', type: 'text', label: 'Heading' },
        { name: 'intro', type: 'textarea', label: 'Intro Text' },
        { name: 'metaDescription', type: 'textarea', label: 'Meta Description' },
        { name: 'emptyText', type: 'text', label: 'Text When There Are No Articles' },
        { name: 'returnLabel', type: 'text', label: 'Article page: return-to-listing link label' },
        { name: 'archiveText', type: 'textarea', label: 'Article footer: News Archive text' },
        {
          name: 'archiveYears',
          type: 'array',
          label: 'Article footer: News Archive links',
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'url', type: 'text', required: true },
          ],
        },
        { name: 'inTheNewsHeading', type: 'text', label: 'Article footer: "USF in the News" heading' },
        {
          name: 'inTheNews',
          type: 'array',
          label: 'Article footer: USF in the News items',
          fields: [
            { name: 'title', type: 'text', required: true },
            { name: 'url', type: 'text', required: true },
            { name: 'date', type: 'text', label: 'Date label (e.g. October 28, 2026)' },
          ],
        },
        { name: 'inTheNewsMoreLabel', type: 'text', label: 'USF in the News: more link label' },
        { name: 'inTheNewsMoreUrl', type: 'text', label: 'USF in the News: more link URL' },
      ],
    },
    {
      name: 'theme',
      type: 'group',
      label: 'Theme',
      admin: { description: 'Site-wide color overrides. "Original" keeps the original USF colors; pick a palette color or "Custom hex…" to override a role.' },
      fields: [
        {
          name: 'font',
          type: 'select',
          label: 'Font',
          defaultValue: 'default',
          options: Object.entries(FONTS).map(([value, f]) => ({ label: f.label, value })),
        },
        ...THEME_ROLES.flatMap((r) => themeColorFields(r.name, r.label)),
      ],
    },
  ],
}
