'use client'

import React, { useEffect, useRef, useState } from 'react'
import { OsmSlippyMap } from './OsmSlippyMap'
import { ExtIcon } from '@/components/du/ExtIcon'

export type OsmPlace = { label: string; lat: number; lng: number; largerUrl: string }

/** Footer map heading + optional location tabs (e.g. North / South Campus) + the slippy map. */
export function OsmPlacesMap({ title, places, zoom, height }: { title: string; places: OsmPlace[]; zoom: number; height: number }) {
  const [i, setI] = useState(0)
  const p = places[i] || places[0]
  // the map tiles load only once the map is about to scroll into view (it sits at the foot of every page)
  const frameRef = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = frameRef.current
    if (!el || near) return
    if (typeof IntersectionObserver === 'undefined') { setNear(true); return }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setNear(true); io.disconnect() } }, { rootMargin: '400px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [near])
  return (
    <>
      <div className="footer-osm__head">
        <h2 className="footer-osm__title">{title}</h2>
        {places.length > 1 ? (
          <div className="footer-osm__tabs" role="tablist" aria-label="Choose campus">
            {places.map((pl, k) => (
              <button key={k} type="button" role="tab" aria-selected={k === i} className="footer-osm__tab" onClick={() => setI(k)}>
                {pl.label}
              </button>
            ))}
          </div>
        ) : null}
        <a className="footer-osm__link" href={p.largerUrl} target="_blank" rel="noopener noreferrer">
          View larger map <ExtIcon />
        </a>
      </div>
      <div
        ref={frameRef}
        className="footer-osm__frame-wrap"
        style={{ '--osm-height': `${height}px`, height: `${height}px`, width: '100%' } as React.CSSProperties}
      >
        {near ? <OsmSlippyMap lat={p.lat} lng={p.lng} zoom={zoom} height={height} title={`${title} – ${p.label}`} /> : null}
      </div>
    </>
  )
}
