import type { CollectionConfig } from 'payload'
import { oxNewsFields } from './OxNewsEventsFields'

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
      type: 'text',
      label: 'Category (free text; separate several with commas)',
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
    { name: 'tags', type: 'text', label: 'Tags (comma separated, shown in the article footer)' },
    {
      name: 'author',
      type: 'text',
      label: 'Author Name',
    },
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Featured Image (article hero; also the listing thumbnail unless a listing image is set)',
    },
    {
      name: 'listingImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Listing Thumbnail (optional)',
    },
    {
      name: 'heroVideoUrl',
      type: 'text',
      label: 'Hero Video Embed URL (e.g. YouTube embed; replaces hero image if set)',
    },
    { name: 'heroCaption', type: 'textarea', label: 'Hero Caption' },
    {
      name: 'externalUrl',
      type: 'text',
      label: 'External URL (listing links here instead of the article page)',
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
    oxNewsFields,
  ],
}

