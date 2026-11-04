'use client'

import React, { useState } from 'react'
import { miscIcons } from './icons'
import { Svg, SmartLink } from './util'

/** Secondary navigation (.sectionNav) with mobile toggle. */
export const SectionNav: React.FC<{ title?: string; links: any[] }> = ({ title, links }) => {
  const [open, setOpen] = useState(false)
  return (
    <nav className="sectionNav">
      <button
        type="button"
        className="sectionNav_toggle toggle toggle--global"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', padding: 0, cursor: 'pointer' }}
      >
        <span className="sectionNav_icon u-icon">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" aria-hidden="true">
            <path
              fill="currentColor"
              d="M16 132h416c8.837 0 16-7.163 16-16V76c0-8.837-7.163-16-16-16H16C7.163 60 0 67.163 0 76v40c0 8.837 7.163 16 16 16zm0 160h416c8.837 0 16-7.163 16-16v-40c0-8.837-7.163-16-16-16H16c-8.837 0-16 7.163-16 16v40c0 8.837 7.163 16 16 16zm0 160h416c8.837 0 16-7.163 16-16v-40c0-8.837-7.163-16-16-16H16c-8.837 0-16 7.163-16 16v40c0 8.837 7.163 16 16 16z"
            />
          </svg>
        </span>{' '}
        {title}
      </button>
      <ul className={`sectionNav_menu ${open ? 'is-open' : ''}`}>
        {links.map((l, i) => (
          <li key={i}>
            <SmartLink href={l.url} newTab={l.isExternal} className={l.isActive ? 'sectionNav_active' : ''}>
              {l.label}
            </SmartLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** Image rotator. prefix = 'u-rotator' (feature) or 'snippetRotator'. One slide visible at a time. */
export const Rotator: React.FC<{
  prefix: 'u-rotator' | 'snippetRotator'
  rootClass: string
  slides: { src?: string; alt?: string; url?: string; newTab?: boolean; caption?: string }[]
  prevLabel?: string
  nextLabel?: string
  slideLabel?: string
}> = ({ prefix, rootClass, slides, prevLabel, nextLabel, slideLabel }) => {
  const [i, setI] = useState(0)
  if (!slides.length) return null
  const n = slides.length
  const go = (d: number) => (e: React.MouseEvent) => {
    e.preventDefault()
    setI((i + d + n) % n)
  }
  const imgOf = (s: (typeof slides)[number]) =>
    prefix === 'u-rotator' ? (
      <img className="u-rotator_image" src={s.src} alt={s.alt || ''} />
    ) : (
      <div
        className="snippetRotator_image"
        style={{ background: `url("${s.src}") no-repeat center center`, backgroundSize: 'cover' }}
      >
        <p className="hidden">{s.alt}</p>
      </div>
    )
  return (
    <div className={rootClass}>
      <div className={`${prefix}_navigation`}>
        <a href="#" className={`${prefix}_prev flex-prev`} onClick={go(-1)}>
          <span className="hidden">{prevLabel}</span>
          <span className={`${prefix}_icon u-icon`}>
            <Svg html={miscIcons.rotatorPrev} />
          </span>
        </a>
        <ol className={`${prefix}_controls u-list`}>
          {slides.map((_, k) => (
            <li key={k} className={`${prefix}_controlItem`}>
              <a
                className={`${prefix}_controlLink`}
                href="#"
                aria-current={k === i % n}
                onClick={(e) => {
                  e.preventDefault()
                  setI(k)
                }}
              >
                <span className="hidden">
                  {slideLabel} {k + 1}
                </span>
              </a>
            </li>
          ))}
        </ol>
        <a href="#" className={`${prefix}_next flex-next`} onClick={go(1)}>
          <span className="hidden">{nextLabel}</span>
          <span className={`${prefix}_icon u-icon`}>
            <Svg html={miscIcons.rotatorNext} />
          </span>
        </a>
      </div>
      <ul className={`${prefix}_slides u-slides u-list`}>
        {slides.map((s, k) => (
          <li key={k} className={`${prefix}_slide u-slide`} style={k !== i % n ? { display: 'none' } : undefined}>
            {s.url ? (
              <SmartLink href={s.url} newTab={s.newTab}>
                {imgOf(s)}
              </SmartLink>
            ) : (
              imgOf(s)
            )}
            {prefix === 'u-rotator' && s.caption && (
              <p className="featureRegion_text u-rotator_text">
                {s.url ? (
                  <SmartLink href={s.url} newTab={s.newTab} className="u-rotator_link">
                    {s.caption}
                  </SmartLink>
                ) : (
                  s.caption
                )}
              </p>
            )}
            {prefix === 'snippetRotator' && s.caption && (
              <div className="snippetRotator_caption u-wrapper u-clearfix">
                <p>{s.caption}</p>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Collapsible panel (.snippetToggle). */
export const Toggle: React.FC<{ title: string; startOpen?: boolean; children: React.ReactNode }> = ({
  title,
  startOpen,
  children,
}) => {
  const [open, setOpen] = useState(!!startOpen)
  return (
    <div className="snippetToggle">
      <p
        className="snippetToggle_toggle toggle toggle--global"
        role="button"
        tabIndex={0}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setOpen(!open)
          }
        }}
        style={{ cursor: 'pointer' }}
      >
        <span className="snippetToggle_icon u-icon">
          <Svg html={miscIcons.toggleIcon} />
        </span>
        {title}
      </p>
      <div className="snippetToggle_content" hidden={!open}>
        {children}
      </div>
    </div>
  )
}

/** Video grid with modal (homepage "Live the Bulls Life"). */
export const VideoGrid: React.FC<{
  cards: { title: string; src?: string; alt?: string; videoUrl?: string }[]
  closeLabel?: string
}> = ({ cards, closeLabel }) => {
  const [active, setActive] = useState<string | null>(null)
  return (
    <>
      <div className="video-grid animate-group">
        {cards.map((c, k) => (
          <div key={k} className="video-grid__item animate animate--stagger animate--slide-in">
            <button
              type="button"
              className="dialog-button"
              onClick={() => c.videoUrl && setActive(c.videoUrl)}
              style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', width: '100%', textAlign: 'left', display: 'block' }}
              aria-label={c.title}
            >
              {c.src && <img loading="lazy" src={c.src} alt={c.alt || c.title} />}
              <span className="video-grid-icon u-icon">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M187.2 100.9C174.8 94.1 159.8 94.4 147.6 101.6C135.4 108.8 128 121.9 128 136L128 504C128 518.1 135.5 531.2 147.6 538.4C159.7 545.6 174.8 545.9 187.2 539.1L523.2 355.1C536 348.1 544 334.6 544 320C544 305.4 536 291.9 523.2 284.9L187.2 100.9z"
                  />
                </svg>
              </span>
            </button>
          </div>
        ))}
      </div>
      {active && (
        <div className="dialog" aria-modal="true" role="dialog" style={{ display: 'block' }}>
          <div className="dialog__overlay" onClick={() => setActive(null)} />
          <div className="dialog__container" role="document">
            <button type="button" className="dialog-button-close" onClick={() => setActive(null)} aria-label={closeLabel}>
              <span className="dialog-button-close-icon u-icon">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M183.1 137.4C170.6 124.9 150.3 124.9 137.8 137.4C125.3 149.9 125.3 170.2 137.8 182.7L275.2 320L137.9 457.4C125.4 469.9 125.4 490.2 137.9 502.7C150.4 515.2 170.7 515.2 183.2 502.7L320.5 365.3L457.9 502.6C470.4 515.1 490.7 515.1 503.2 502.6C515.7 490.1 515.7 469.8 503.2 457.3L365.8 320L503.1 182.6C515.6 170.1 515.6 149.8 503.1 137.3C490.6 124.8 470.3 124.8 457.8 137.3L320.5 274.7L183.1 137.4z"
                  />
                </svg>
              </span>
            </button>
            <div className="dialog__content">
              <div className="dialog__embed--yt-shorts">
                <iframe
                  src={active}
                  title={cards.find((c) => c.videoUrl === active)?.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
