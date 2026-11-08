import type { CollectionConfig } from 'payload'
import { MAX_HERO_VIDEO_MB, DEFAULT_MAX_IMAGE_MB, limitUploads } from './Media'

export const OxMedia: CollectionConfig = {
  slug: 'ox-media',
  labels: {
    singular: 'Template 2 Media',
    plural: 'Template 2 Media',
  },
  admin: {
    group: 'Template 2',
    description: `Media library for Template 2 (Oxford-style). Files are saved to public/media-ox/ and tracked in git. Videos must be MP4 (H.264) or WebM. Max sizes follow Site Settings → Uploads (defaults: video ${MAX_HERO_VIDEO_MB} MB, image ${DEFAULT_MAX_IMAGE_MB} MB).`,
    defaultColumns: ['filename', 'alt', 'mimeType', 'filesize', 'updatedAt'],
  },
  hooks: {
    beforeOperation: [limitUploads],
  },
  upload: {
    staticDir: 'public/media-ox',
    adminThumbnail: 'thumbnail',
    imageSizes: [
      {
        name: 'thumbnail',
        width: 400,
        height: 300,
        position: 'centre',
      },
      {
        name: 'card',
        width: 768,
        height: 512,
        position: 'centre',
      },
      {
        name: 'hero',
        width: 1920,
        height: 1080,
        position: 'centre',
      },
    ],
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: false,
      label: 'Alt Text',
    },
    {
      name: 'caption',
      type: 'text',
      label: 'Caption',
    },
  ],
}

