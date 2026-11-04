import type { CollectionConfig } from 'payload'

export const News: CollectionConfig = {
  slug: 'news',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'publishedAt', 'status'],
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Article Title',
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'category',
      type: 'select',
      defaultValue: 'Campus News',
      options: [
        { label: 'Campus News', value: 'Campus News' },
        { label: 'Research & Innovation', value: 'Research & Innovation' },
        { label: 'Student Life', value: 'Student Life' },
        { label: 'Athletics', value: 'Athletics' },
        { label: 'Community', value: 'Community' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'author',
      type: 'text',
      label: 'Author Name',
    },
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Featured Image',
    },
    {
      name: 'fallbackImageUrl',
      type: 'text',
      label: 'Fallback Image Path (e.g. /assets/images/...)',
    },
    {
      name: 'excerpt',
      type: 'textarea',
      label: 'Summary / Excerpt',
    },
    {
      name: 'content',
      type: 'richText',
      label: 'Article Content',
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'published',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
  ],
}

