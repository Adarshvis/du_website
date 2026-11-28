import type { CollectionConfig } from 'payload'
import { oxBlocks } from '../blocks/ox'

export const OxPages: CollectionConfig = {
  slug: 'ox-pages',
  labels: {
    singular: 'Template 2 Page',
    plural: 'Template 2 Pages',
  },
  admin: {
    group: 'Template 2',
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'updatedAt'],
    description:
      'Pages built with Template 2 blocks. Pages from Template 4 (the central hub), Template 1 and Template 3 are also shown on the Template 2 site, translated into Template 2 blocks — those shared pages are listed in the box below. Create a page here only to give Template 2 its own version of a slug; it then replaces the shared one.',
    components: {
      beforeList: ['/components/admin/SharedPages#SharedIntoOx'],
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
      label: 'Template 2 (Oxford-style) Layout Blocks',
      required: false,
      blocks: oxBlocks,
    },
  ],
}

