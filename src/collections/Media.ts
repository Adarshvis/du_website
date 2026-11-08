import { APIError, type CollectionBeforeOperationHook, type CollectionConfig, type Payload, type PayloadRequest } from 'payload'

/** Slug of the global that holds the admin-editable upload limits (Site Settings → Uploads). */
export const UPLOAD_SETTINGS_SLUG = 'site-settings'

const envMB = (name: string): number | undefined => {
  const n = Number(process.env[name])
  return Number.isFinite(n) && n > 0 ? n : undefined
}

/**
 * Absolute ceiling for any single upload (MB). The framework/proxy body limits are raised to the
 * same env var in payload.config.ts / next.config.mjs, so the CMS setting can never exceed them.
 */
export const UPLOAD_HARD_LIMIT_MB = envMB('UPLOAD_HARD_LIMIT_MB') ?? 500

/** Fallback video limit when Site Settings can't be read (or is unset). Override with MAX_HERO_VIDEO_MB in .env. */
export const MAX_HERO_VIDEO_MB = envMB('MAX_HERO_VIDEO_MB') ?? 50
/** Fallback image limit when Site Settings can't be read (or is unset). */
export const DEFAULT_MAX_IMAGE_MB = 20

export type UploadLimits = { videoMB: number; imageMB: number }

const CACHE_TTL_MS = 30_000
let cache: { limits: UploadLimits; at: number } | null = null

/** Called from the Site Settings afterChange hook so a saved limit applies to the next upload. */
export const clearUploadLimitsCache = () => {
  cache = null
}

const pick = (value: unknown, fallback: number): number => {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? Math.min(n, UPLOAD_HARD_LIMIT_MB) : Math.min(fallback, UPLOAD_HARD_LIMIT_MB)
}

/**
 * Current upload limits from Site Settings → Uploads, cached for 30 s per server process.
 * Pass `req` when called inside an operation so the read shares its transaction.
 * Falls back to env MAX_HERO_VIDEO_MB / 50 MB (video) and 20 MB (image) if the global can't be read.
 */
export const getUploadLimits = async (payload: Payload, req?: PayloadRequest): Promise<UploadLimits> => {
  if (cache && Date.now() - cache.at < CACHE_TTL_MS) return cache.limits
  let settings: { maxVideoUploadMB?: number | null; maxImageUploadMB?: number | null } | undefined
  try {
    settings = (await payload.findGlobal({ slug: UPLOAD_SETTINGS_SLUG, depth: 0, req, overrideAccess: true })) as typeof settings
  } catch (err) {
    payload.logger.warn({ err, msg: 'Could not read upload limits from Site Settings; using defaults.' })
    // Don't cache the fallback: retry on the next upload.
    return { videoMB: pick(undefined, MAX_HERO_VIDEO_MB), imageMB: pick(undefined, DEFAULT_MAX_IMAGE_MB) }
  }
  const limits: UploadLimits = {
    videoMB: pick(settings?.maxVideoUploadMB, MAX_HERO_VIDEO_MB),
    imageMB: pick(settings?.maxImageUploadMB, DEFAULT_MAX_IMAGE_MB),
  }
  cache = { limits, at: Date.now() }
  return limits
}

const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm']

const tooLarge = (kind: 'Video' | 'Image', sizeMB: number, maxMB: number, hint: string) =>
  new APIError(
    `${kind} is ${sizeMB.toFixed(1)} MB; the maximum is ${maxMB} MB (Site Settings → Uploads). ${hint}`,
    413,
    undefined,
    true,
  )

/**
 * Rejects oversized / unsupported uploads before Payload writes the file or generates any
 * derivatives. Runs for create + update. `req.file` is populated by the REST multipart parser
 * (addDataAndFileToRequest) and by the Local API (`file` / `filePath`) before beforeOperation.
 * Videos must be MP4/WebM and within the video limit; images within the image limit;
 * PDFs and other files pass through untouched.
 */
export const limitUploads: CollectionBeforeOperationHook = async ({ operation, req }) => {
  if (operation !== 'create' && operation !== 'update') return
  const file = req.file
  if (!file?.mimetype) return
  const mimetype = file.mimetype.toLowerCase()
  const isVideo = mimetype.startsWith('video/')
  const isImage = mimetype.startsWith('image/')
  if (!isVideo && !isImage) return

  if (isVideo && !ALLOWED_VIDEO_TYPES.includes(mimetype)) {
    throw new APIError(
      `Unsupported video format (${mimetype}). Please upload an MP4 (H.264) or WebM file.`,
      400,
      undefined,
      true,
    )
  }

  const { videoMB, imageMB } = await getUploadLimits(req.payload, req)
  const sizeMB = (file.size || 0) / (1024 * 1024)
  if (isVideo && sizeMB > videoMB) {
    throw tooLarge('Video', sizeMB, videoMB, 'Please compress it (e.g. 1920×1080, H.264, ~5–8 Mbps) before uploading.')
  }
  if (isImage && sizeMB > imageMB) {
    throw tooLarge('Image', sizeMB, imageMB, 'Please resize or compress it before uploading.')
  }
}

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    // Static fallback; the live limits are shown by the Description component below.
    description: `Images, documents and videos. Videos must be MP4 (H.264) or WebM. Max upload sizes are set in Site Settings → Uploads (defaults: video ${MAX_HERO_VIDEO_MB} MB, image ${DEFAULT_MAX_IMAGE_MB} MB).`,
    components: {
      Description: '/components/admin/UploadLimitDescription#MediaCollectionDescription',
    },
  },
  hooks: {
    beforeOperation: [limitUploads],
  },
  upload: {
    staticDir: 'public/media',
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
