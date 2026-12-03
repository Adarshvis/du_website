'use client'

import React, { useEffect, useRef, useState } from 'react'

const TILE_SIZE = 256
const MAX_LAT = 85.05112878

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

function projectPx(lat: number, lng: number, zoom: number) {
  const worldSize = Math.pow(2, zoom) * TILE_SIZE
  const clampedLat = clamp(lat, -MAX_LAT, MAX_LAT)
  const rad = (clampedLat * Math.PI) / 180
  const x = ((lng + 180) / 360) * worldSize
  const y = ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * worldSize
  return { x, y, worldSize }
}

function unprojectPx(px: number, py: number, zoom: number) {
  const worldSize = Math.pow(2, zoom) * TILE_SIZE
  const lng = (px / worldSize) * 360 - 180
  const yNorm = clamp(py / worldSize, 0.0001, 0.9999)
  const lat = (Math.atan(Math.sinh(Math.PI * (1 - 2 * yNorm))) * 180) / Math.PI
  return { lat: clamp(lat, -MAX_LAT, MAX_LAT), lng }
}

export interface OsmSlippyMapProps {
  lat: number
  lng: number
  zoom: number
  height: number
  title: string
}

export function OsmSlippyMap({ lat, lng, zoom, height, title }: OsmSlippyMapProps) {
  const stageRef = useRef<HTMLDivElement | null>(null)
  const [size, setSize] = useState<{ w: number; h: number }>({ w: 1280, h: height })
  const [view, setView] = useState<{ lat: number; lng: number; zoom: number }>({ lat, lng, zoom })
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; pointerId: number }>({
    active: false,
    startX: 0,
    startY: 0,
    pointerId: -1,
  })

  useEffect(() => {
    setView({ lat, lng, zoom })
    setDragOffset({ x: 0, y: 0 })
  }, [lat, lng, zoom])

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const update = () => {
      const rect = el.getBoundingClientRect()
      if (rect.width > 0) setSize({ w: Math.round(rect.width), h: Math.round(rect.height || height) })
    }
    update()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [height])

  const n = Math.pow(2, view.zoom)
  const centerProj = projectPx(view.lat, view.lng, view.zoom)
  const effectiveCenterX = centerProj.x - dragOffset.x
  const effectiveCenterY = clamp(centerProj.y - dragOffset.y, 0, centerProj.worldSize)

  const halfW = Math.max(size.w, 640) / 2
  const halfH = Math.max(size.h, height) / 2
  const minTileX = Math.floor((effectiveCenterX - halfW) / TILE_SIZE) - 1
  const maxTileX = Math.floor((effectiveCenterX + halfW) / TILE_SIZE) + 1
  const minTileY = Math.max(0, Math.floor((effectiveCenterY - halfH) / TILE_SIZE) - 1)
  const maxTileY = Math.min(n - 1, Math.floor((effectiveCenterY + halfH) / TILE_SIZE) + 1)

  const tiles: Array<{ key: string; url: string; leftPx: number; topPx: number }> = []
  for (let ty = minTileY; ty <= maxTileY; ty++) {
    for (let tx = minTileX; tx <= maxTileX; tx++) {
      const wrappedX = ((tx % n) + n) % n
      tiles.push({
        key: `${view.zoom}/${tx}/${ty}`,
        url: `https://tile.openstreetmap.org/${view.zoom}/${wrappedX}/${ty}.png`,
        leftPx: tx * TILE_SIZE - effectiveCenterX,
        topPx: ty * TILE_SIZE - effectiveCenterY,
      })
    }
  }

  const pinProj = projectPx(lat, lng, view.zoom)
  const pinLeftPx = pinProj.x - effectiveCenterX
  const pinTopPx = pinProj.y - effectiveCenterY
  const hasPanned = Math.abs(view.lat - lat) > 1e-6 || Math.abs(view.lng - lng) > 1e-6 || view.zoom !== zoom

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as HTMLElement)?.closest('button, a')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragRef.current = { active: true, startX: e.clientX, startY: e.clientY, pointerId: e.pointerId }
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return
    setDragOffset({ x: e.clientX - dragRef.current.startX, y: e.clientY - dragRef.current.startY })
  }

  const commitDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return
    const dx = e.clientX - dragRef.current.startX
    const dy = e.clientY - dragRef.current.startY
    dragRef.current.active = false
    setDragOffset({ x: 0, y: 0 })
    if (dx === 0 && dy === 0) return
    const next = unprojectPx(centerProj.x - dx, centerProj.y - dy, view.zoom)
    setView((prev) => ({ ...prev, lat: next.lat, lng: next.lng }))
  }

  const stepZoom = (delta: number) =>
    setView((prev) => ({ ...prev, zoom: clamp(prev.zoom + delta, 1, 19) }))

  return (
    <div
      ref={stageRef}
      className="footer-osm__stage"
      role="application"
      aria-label={`${title} (interactive OpenStreetMap)`}
      style={{
        position: 'relative',
        width: '100%',
        height: `${height}px`,
        overflow: 'hidden',
        touchAction: 'pan-y',
        cursor: dragOffset.x !== 0 || dragOffset.y !== 0 ? 'grabbing' : 'grab',
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={commitDrag}
      onPointerCancel={commitDrag}
    >
      <div className="footer-osm__tiles" aria-hidden="true">
        {tiles.map((t) => (
          <img
            key={t.key}
            className="footer-osm__tile"
            src={t.url}
            alt=""
            width={TILE_SIZE}
            height={TILE_SIZE}
            draggable={false}
            decoding="async"
            referrerPolicy="strict-origin-when-cross-origin"
            style={{
              position: 'absolute',
              left: `calc(50% + ${Math.round(t.leftPx)}px)`,
              top: `calc(50% + ${Math.round(t.topPx)}px)`,
              width: `${TILE_SIZE}px`,
              height: `${TILE_SIZE}px`,
              maxWidth: 'none',
              maxHeight: 'none',
              display: 'block',
              userSelect: 'none',
              pointerEvents: 'none',
            }}
          />
        ))}
      </div>

      <div
        className="footer-osm__pin"
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: `calc(50% + ${Math.round(pinLeftPx)}px)`,
          top: `calc(50% + ${Math.round(pinTopPx)}px)`,
          transform: 'translate(-50%, -100%)',
          pointerEvents: 'none',
        }}
      >
        <svg width="28" height="40" viewBox="0 0 28 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="14" cy="38" rx="7" ry="2.2" fill="rgba(0,0,0,0.28)" />
          <path
            d="M14 1.5C7.1 1.5 1.5 7.1 1.5 14c0 8.9 10.6 21.3 12 22.8.3.3.7.3 1 0 1.4-1.5 12-13.9 12-22.8C26.5 7.1 20.9 1.5 14 1.5z"
            fill="#8fd400"
            stroke="#2f5200"
            strokeWidth="1.5"
          />
          <circle cx="14" cy="14" r="4.8" fill="#ffffff" />
        </svg>
      </div>

      <div className="footer-osm__controls">
        <button
          type="button"
          className="footer-osm__ctrl-btn"
          onClick={() => stepZoom(1)}
          disabled={view.zoom >= 19}
          aria-label="Zoom in"
          title="Zoom in"
        >
          +
        </button>
        <button
          type="button"
          className="footer-osm__ctrl-btn"
          onClick={() => stepZoom(-1)}
          disabled={view.zoom <= 1}
          aria-label="Zoom out"
          title="Zoom out"
        >
          −
        </button>
        {hasPanned && (
          <button
            type="button"
            className="footer-osm__ctrl-btn footer-osm__ctrl-btn--reset"
            onClick={() => setView({ lat, lng, zoom })}
            aria-label="Reset map center"
            title="Reset map view"
          >
            ⟲
          </button>
        )}
      </div>

      <div className="footer-osm__attrib">
        <span>
          ©{' '}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: '#0f172a' }}
          >
            OpenStreetMap
          </a>{' '}
          contributors
        </span>
      </div>
    </div>
  )
}
