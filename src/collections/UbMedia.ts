import type { CollectionConfig } from 'payload'
import { OxMedia } from './OxMedia'

/** Template 3 media library: same upload rules and sizes as Template 2, stored in public/media-ub/ (tracked in git). */
export const UbMedia: CollectionConfig = {
  ...OxMedia,
  slug: 'ub-media',
  labels: { singular: 'Template 3 Media', plural: 'Template 3 Media' },
  admin: {
    ...OxMedia.admin,
    group: 'Template 3',
    description: 'Media library for Template 3 (Buffalo-style). Files are saved to public/media-ub/ and tracked in git. Same size limits as the other libraries (Site Settings → Uploads).',
  },
  upload: { ...(OxMedia.upload as object), staticDir: 'public/media-ub' },
}
