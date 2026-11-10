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
    description: 'Pages for Template 2 (Oxford-style / proto-ox). Each page is independently managed here.',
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

