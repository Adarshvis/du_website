import React from 'react'
import { mediaUrl, type Any } from './lib'

/** Fixed decorative crest behind page content (proto shared/watermark.html), from ox-theme-settings.watermark. */
export function OxWatermark({ settings }: { settings?: Any }) {
  const wm = settings?.watermark
  if (wm?.enabled === false) return null
  const src = mediaUrl(wm?.customImage) || '/ox-assets/images/watermark.svg'
  const pct = typeof wm?.opacity === 'number' ? Math.min(100, Math.max(0, wm.opacity)) : 100
  // .c-watermark--page has opacity .33 in components.css; the setting scales it.
  const style = pct !== 100 ? { opacity: +(0.33 * (pct / 100)).toFixed(3) } : undefined
  return (
    <div className="c-watermark c-watermark--page" aria-hidden="true" style={style}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" />
    </div>
  )
}
