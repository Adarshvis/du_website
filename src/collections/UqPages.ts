import type { CollectionConfig } from 'payload'
import { uqBlocks } from '../blocks/unique'

export const UqPages: CollectionConfig = {
  slug: 'uq-pages',
  labels: {
    singular: 'Template 4 Page',
    plural: 'Template 4 Pages',
  },
  admin: {
    group: 'Template 4 — Unique',
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'updatedAt'],
    description:
      'Pages built with Template 4 blocks. Template 4 is the central hub: its pages are shown on every other template, and pages from Templates 1, 2 and 3 are shown here, translated into Template 4 blocks — those shared pages are listed in the box below. Create a page here only to give Template 4 its own version of a slug; it then replaces the shared one.',
    components: {
      beforeList: ['/components/admin/SharedPages#SharedIntoUq'],
    },
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Page Title',
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      label: 'Page Slug (use "home" for homepage)',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'metaDescription',
      type: 'textarea',
      label: 'SEO Meta Description',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'hideFeedback',
      type: 'checkbox',
      label: 'Hide the "Was this page helpful?" band on this page',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'proto-ox omits it on the home page and the 404 page.' },
    },
    {
      name: 'breadcrumbs',
      type: 'array',
      label: 'Breadcrumb Navigation',
      admin: {
        position: 'sidebar',
      },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: false },
      ],
    },
    {
      name: 'layout',
      type: 'blocks',
      label: 'Template 4 (Unique) Layout Blocks',
      required: false,
      blocks: uqBlocks,
    },
  ],
}

