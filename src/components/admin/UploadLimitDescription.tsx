// Server components (no 'use client'): Payload renders them with `payload` in props, so they read the
// live limits from Site Settings → Uploads through the same cached getter the Media upload hook uses.
import type { Payload } from 'payload'
import { getUploadLimits } from '@/collections/Media'

type Props = { payload: Payload; path?: string }

/** Field description for the Home Hero background video upload. */
export async function HeroVideoFieldDescription({ payload, path }: Props) {
  const { videoMB } = await getUploadLimits(payload)
  return (
    <div className={`field-description field-description-${(path ?? '').replace(/\./g, '__')}`}>
      MP4 (H.264) or WebM only, max {videoMB} MB (set in Site Settings → Uploads). Recommended 1920×1080, ~5–8 Mbps,
      10–30 s loop, no audio.
    </div>
  )
}

/** Description shown above the Media collection list. */
export async function MediaCollectionDescription({ payload }: Props) {
  const { videoMB, imageMB } = await getUploadLimits(payload)
  return (
    <div className="custom-view-description">
      Images, documents and videos. Videos must be MP4 (H.264) or WebM, max {videoMB} MB; images max {imageMB} MB. Limits
      are set in Site Settings → Uploads.
    </div>
  )
}
