import type { CollectionConfig } from 'payload'
import { UB_BLOCKS } from '../blocks/ub'

export const UbPages: CollectionConfig = {
  slug: 'ub-pages',
  labels: { singular: 'Template 3 Page', plural: 'Template 3 Pages' },
  admin: {
    group: 'Template 3',
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'updatedAt'],
    description:
      'Pages built with Template 3 (Buffalo-style) blocks. Pages from Template 4 (the central hub), Template 2 and Template 1 are also shown on the Template 3 site, translated into these blocks — those shared pages are listed in the box below. Create a page here only to give Template 3 its own version of a slug; it then replaces the shared one.',
    components: {
      beforeList: ['/components/admin/SharedPages#SharedIntoUb'],
    },
  },
  access: { read: () => true },
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Page Title' },
    { name: 'slug', type: 'text', required: true, unique: true, label: 'Page Slug (use "home" for homepage)', admin: { position: 'sidebar' } },
    { name: 'metaDescription', type: 'textarea', label: 'SEO Meta Description', admin: { position: 'sidebar' } },
    {
      name: 'breadcrumbs',
      type: 'array',
      label: 'Breadcrumbs (Homepage is added automatically)',
      admin: { position: 'sidebar' },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text' },
      ],
    },
    { name: 'layout', type: 'blocks', label: 'Template 3 (Buffalo-style) Layout Blocks', blocks: UB_BLOCKS },
  ],
}
