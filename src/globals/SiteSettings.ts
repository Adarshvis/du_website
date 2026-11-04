import type { GlobalConfig } from 'payload'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings & SEO',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'siteTitle',
      type: 'text',
      label: 'Default Site Title',
      defaultValue: 'University of South Florida | Tampa, St. Petersburg, FL',
      required: true,
    },
    {
      name: 'metaDescription',
      type: 'textarea',
      label: 'Default Meta Description',
      defaultValue: 'The University of South Florida (USF) is a high-impact, global research university dedicated to student success serving Tampa and St. Petersburg.',
    },
    {
      name: 'keywords',
      type: 'text',
      label: 'Meta Keywords',
      defaultValue: 'USF, University of South Florida, Tampa, St. Petersburg, USF Health, USF Athletics, USF News, events, calendar, apply, admissions',
    },
    {
      name: 'ogImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Default Social Share (OG) Image',
    },
  ],
}

