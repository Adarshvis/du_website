import type { CollectionConfig } from 'payload'
import { duBlocks } from '../blocks/du'

export const DuPages: CollectionConfig = {
  slug: 'du-pages',
  labels: {
    singular: 'Template 5 Page',
    plural: 'Template 5 Pages',
  },
  admin: {
    group: 'Template 5',
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'updatedAt'],
    description:
      'Pages built with Template 5 (DU redesign) blocks. Use the slug "home" for the home page. A page here replaces the shared/translated page for the same slug on the Template 5 site.',
    components: {
      beforeList: ['/components/admin/SharedPages#SharedIntoDu'],
    },
  },
  access: {
    read: () => true,
  },
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Page Title' },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      label: 'Page Slug (use "home" for homepage)',
      admin: { position: 'sidebar' },
    },
    {
      name: 'metaDescription',
      type: 'textarea',
      label: 'SEO Meta Description',
      admin: { position: 'sidebar' },
    },
    {
      name: 'breadcrumbs',
      type: 'array',
      label: 'Breadcrumb Navigation',
      admin: { position: 'sidebar' },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: false },
      ],
    },
    {
      name: 'layout',
      type: 'blocks',
      label: 'Template 5 (DU redesign) Layout Blocks',
      required: false,
      blocks: duBlocks,
    },
  ],
}
