'use client'
import React, { useEffect, useState } from 'react'
import { A, isExternalUrl, str, type Any } from './lib'
import { Icon } from './DuIcons'

const PHOTOS = [
  { src: '/du-assets/images/admissions/campus-4.jpg', alt: 'University of Delhi students studying in the library' },
  { src: '/du-assets/images/admissions/campus-6.jpg', alt: 'Classical dance performance at University of Delhi' },
  { src: '/du-assets/images/admissions/campus-1.jpg', alt: 'Students performing classical music at University of Delhi' },
  { src: '/du-assets/images/admissions/campus-2.jpg', alt: 'Faculty mentoring students at University of Delhi' },
  { src: '/du-assets/images/admissions/campus-3.jpg', alt: 'Students attending a seminar at University of Delhi' },
  { src: '/du-assets/images/admissions/campus-5.jpg', alt: 'Campus festival activities at University of Delhi' },
]

function renderHeading(text: string) {
  const words = text.trim().split(/\s+/)
  if (words.length < 2) return text
  const last = words.pop()
  return (
    <>
      {words.join(' ')} <em>{last}</em>
    </>
  )
}

export function DuAdmissionsCta({ block, headingId }: { block: Any; headingId: string }) {
  const [idx, setIdx] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const id = setInterval(() => setIdx((i) => (i + 1) % PHOTOS.length), 4500)
    return () => clearInterval(id)
  }, [paused])

  const heading = str(block?.heading) || 'Ready to start your exciting journey?'
  const btnLabel = str(block?.button?.label)
  const btnUrl = str(block?.button?.url)

  return (
    <section
      className="section adm-cta"
      id={str(block?.sec?.anchor) || undefined}
      aria-labelledby={headingId}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="adm-cta__wm" src="/api/du-media/file/college.webp" alt="" aria-hidden="true" loading="lazy" />
      <div className="wrap adm-cta__grid">
        <div className="adm-cta__in">
          <p className="adm-cta__eyebrow">University of Delhi</p>
          <h2 id={headingId}>{renderHeading(heading)}</h2>
          {str(block?.text) ? <p className="adm-cta__lead">{block.text}</p> : null}
          {btnLabel && btnUrl ? (
            <A href={btnUrl} newTab={block.button.newTab} className="adm-cta__btn">
              {btnLabel} <Icon name="arrow-right" size={16} />
              {isExternalUrl(btnUrl) ? <span className="sr"> (opens external site)</span> : null}
            </A>
          ) : null}
          <div className="adm-cta__dots" role="tablist" aria-label="Campus photos">
            {PHOTOS.map((p, i) => (
              <button
                key={p.src}
                type="button"
                role="tab"
                aria-selected={i === idx}
                aria-label={`Show campus photo ${i + 1} of ${PHOTOS.length}`}
                onClick={() => setIdx(i)}
              />
            ))}
            <span className="adm-cta__rule" aria-hidden="true" />
          </div>
        </div>
        <div className="adm-cta__deck" onClick={() => setIdx((i) => (i + 1) % PHOTOS.length)}>
          <span className="adm-cta__layer adm-cta__layer--tr" aria-hidden="true" />
          <span className="adm-cta__layer adm-cta__layer--bl" aria-hidden="true" />
          <div className="adm-cta__stack">
            {PHOTOS.map((p, i) => {
              const offset = (i - idx + PHOTOS.length) % PHOTOS.length
              const role = offset === 0 ? 'is-front' : offset === 1 ? 'is-next' : offset === 2 ? 'is-back' : 'is-hidden'
              return (
                <figure key={p.src} className={`adm-cta__card ${role}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.src} alt={p.alt} loading={i === 0 ? 'eager' : 'lazy'} decoding="async" />
                </figure>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
