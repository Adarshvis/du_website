import React from 'react'
import { OsmSlippyMap } from './OsmSlippyMap'

export interface OsmFooterConfig {
  mode?: 'inherit' | 'openstreetmap' | 'disabled' | string | null
  title?: string | null
  lat?: number | null
  lng?: number | null
  zoom?: number | null
  height?: number | null
}

const DEFAULT_LAT = 28.6889
const DEFAULT_LNG = 77.209
const DEFAULT_ZOOM = 15
const DEFAULT_HEIGHT = 300
const DEFAULT_TITLE = 'Campus Location Map'

const clampNum = (v: unknown, fallback: number, min: number, max: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback

export function buildOsmUrls(rawLat: unknown, rawLng: unknown, rawZoom: unknown) {
  const lat = clampNum(rawLat, DEFAULT_LAT, -90, 90)
  const lng = clampNum(rawLng, DEFAULT_LNG, -180, 180)
  const zoom = Math.round(clampNum(rawZoom, DEFAULT_ZOOM, 1, 19))
  const delta = Math.max(0.004, 0.18 / Math.pow(2, zoom - 12))
  const bbox = `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`
  return {
    lat,
    lng,
    zoom,
    embedUrl: `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${lat}%2C${lng}`,
    largerUrl: `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=${zoom}/${lat}/${lng}`,
  }
}

export function resolveOsmDisplay(osm?: OsmFooterConfig | null) {
  if (!osm || osm.mode !== 'openstreetmap') return null
  const { lat, lng, zoom, embedUrl, largerUrl } = buildOsmUrls(osm.lat, osm.lng, osm.zoom)
  const height = Math.round(clampNum(osm.height, DEFAULT_HEIGHT, 150, 600))
  const title = typeof osm.title === 'string' && osm.title.trim() ? osm.title.trim() : DEFAULT_TITLE
  return { title, lat, lng, zoom, height, embedUrl, largerUrl }
}

/** Shared configurable OpenStreetMap embed panel for template footers. */
export function FooterOsmMap({ osm, className }: { osm?: OsmFooterConfig | null; className?: string }) {
  const resolved = resolveOsmDisplay(osm)
  if (!resolved) return null

  return (
    <section className={className ? `footer-osm ${className}` : 'footer-osm'} aria-label={resolved.title}>
      <div className="footer-osm__head">
        <h2 className="footer-osm__title">{resolved.title}</h2>
        <a
          className="footer-osm__link"
          href={resolved.largerUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          View larger map ↗
        </a>
      </div>
      <div
        className="footer-osm__frame-wrap"
        style={{ '--osm-height': `${resolved.height}px`, height: `${resolved.height}px`, width: '100%' } as React.CSSProperties}
      >
        <OsmSlippyMap
          lat={resolved.lat}
          lng={resolved.lng}
          zoom={resolved.zoom}
          height={resolved.height}
          title={resolved.title}
        />
      </div>
    </section>
  )
}
