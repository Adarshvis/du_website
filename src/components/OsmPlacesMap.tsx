'use client'

import React, { useState } from 'react'
import { OsmSlippyMap } from './OsmSlippyMap'

export type OsmPlace = { label: string; lat: number; lng: number; largerUrl: string }

/** Footer map heading + optional location tabs (e.g. North / South Campus) + the slippy map. */
export function OsmPlacesMap({ title, places, zoom, height }: { title: string; places: OsmPlace[]; zoom: number; height: number }) {
  const [i, setI] = useState(0)
  const p = places[i] || places[0]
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
          View larger map ↗
        </a>
      </div>
      <div
        className="footer-osm__frame-wrap"
        style={{ '--osm-height': `${height}px`, height: `${height}px`, width: '100%' } as React.CSSProperties}
      >
        <OsmSlippyMap lat={p.lat} lng={p.lng} zoom={zoom} height={height} title={`${title} – ${p.label}`} />
      </div>
    </>
  )
}
