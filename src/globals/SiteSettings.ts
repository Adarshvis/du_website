import type { GlobalConfig } from 'payload'
import { DEFAULT_MAX_IMAGE_MB, UPLOAD_HARD_LIMIT_MB, UPLOAD_SETTINGS_SLUG, clearUploadLimitsCache } from '../collections/Media'
import { FONTS, THEME_ROLES, themeColorFields } from './palette'

export const SiteSettings: GlobalConfig = {
  slug: UPLOAD_SETTINGS_SLUG,
  label: 'Site Settings & SEO',
  access: { read: () => true },
  hooks: {
    // The Media upload hook caches these limits for 30 s; drop the cache so a save applies immediately.
    afterChange: [() => clearUploadLimitsCache()],
  },
  fields: [
    {
      name: 'siteTemplate',
      type: 'select',
      label: 'Site template',
      required: true,
      defaultValue: 'usf',
      options: [
        { label: 'Template 1 — USF (default)', value: 'usf' },
        { label: 'Template 2 — Oxford-style (proto-ox)', value: 'ox' },
        { label: 'Template 3 — Buffalo-style', value: 'ub' },
        { label: 'Template 4 — Unique (best of 1–3)', value: 'unique' },
        { label: 'Template 5 — DU redesign (du)', value: 'du' },
      ],
      admin: {
        description:
          'Switches the active website design. Content is shared: write a page once in any template (Pages, Template 2 Pages or Template 3 Pages) and the other templates show it automatically, re-built from its own blocks — images, text, links, cards, stats, accordions, news/events feeds. A page that exists in the active template with the same slug always wins, so create one only where you want that template to look different. Header/Footer menus, logo, social and legal links also fill in from the other template when left empty.',
      },
    },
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
          admin: {
            description:
              'Applies to every template (body and headings). "Original" keeps each template’s own fonts, including the Template 2 / Template 3 Theme font settings.',
          },
          options: Object.entries(FONTS).map(([value, f]) => ({ label: f.label, value })),
        },
        ...THEME_ROLES.flatMap((r) => themeColorFields(r.name, r.label)),
      ],
    },
    {
      // Unnamed collapsible: fields stay top-level on the global (siteSettings.maxVideoUploadMB).
      type: 'collapsible',
      label: 'Uploads',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'maxVideoUploadMB',
          type: 'number',
          label: 'Max video upload size (MB)',
          defaultValue: 50,
          min: 1,
          max: UPLOAD_HARD_LIMIT_MB,
          admin: {
            step: 1,
            description: `Applies to every video uploaded to the Media library (MP4/WebM only). Larger uploads are rejected. Hard ceiling: ${UPLOAD_HARD_LIMIT_MB} MB. The web server / reverse proxy in front of the CMS must also allow uploads of this size (see docs/UPLOADS.md).`,
          },
        },
        {
          name: 'maxImageUploadMB',
          type: 'number',
          label: 'Max image upload size (MB)',
          defaultValue: DEFAULT_MAX_IMAGE_MB,
          min: 1,
          max: UPLOAD_HARD_LIMIT_MB,
          admin: {
            step: 1,
            description: `Applies to every image uploaded to the Media library. Larger uploads are rejected. Hard ceiling: ${UPLOAD_HARD_LIMIT_MB} MB. The web server / reverse proxy must also allow this size (see docs/UPLOADS.md).`,
          },
        },
      ],
    },
  ],
}
