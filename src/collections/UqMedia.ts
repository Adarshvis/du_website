import type { CollectionConfig } from 'payload'
import { MAX_HERO_VIDEO_MB, DEFAULT_MAX_IMAGE_MB, limitUploads } from './Media'

export const UqMedia: CollectionConfig = {
  slug: 'uq-media',
  labels: {
    singular: 'Template 4 Media',
    plural: 'Template 4 Media',
  },
  admin: {
    group: 'Template 4 — Unique',
    description: `Media library for Template 4 (Unique). Files are saved to public/media-unique/ and tracked in git. Videos must be MP4 (H.264) or WebM. Max sizes follow Site Settings → Uploads (defaults: video ${MAX_HERO_VIDEO_MB} MB, image ${DEFAULT_MAX_IMAGE_MB} MB).`,
    defaultColumns: ['filename', 'alt', 'mimeType', 'filesize', 'updatedAt'],
  },
  hooks: {
    beforeOperation: [limitUploads],
  },
  upload: {
    staticDir: 'public/media-unique',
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

