'use client'

import React, { useEffect, useRef, useState } from 'react'
import { Dialog } from './Dialog'
import { miscIcons } from './icons'
import { Svg, SmartLink } from './util'

/** Secondary navigation (.sectionNav) with mobile toggle. */
export const SectionNav: React.FC<{
  title?: string
  links: any[]
  isCard?: boolean
  cardBg?: string
  cardBorderColor?: string
  cardActiveColor?: string
  cardLinkColor?: string
  cardHoverBg?: string
  cardShadow?: 'none' | 'light' | 'medium' | 'strong' | string
}> = ({
  title,
  links,
  isCard = false,
  cardBg,
  cardBorderColor,
  cardActiveColor,
  cardLinkColor,
  cardHoverBg,
  cardShadow = 'medium',
}) => {
  const [open, setOpen] = useState(false)

  const cardStyle: React.CSSProperties = isCard
    ? ({
        ...(cardBg ? { '--sidebar-card-bg': cardBg } : {}),
        ...(cardBorderColor ? { '--sidebar-card-border': cardBorderColor } : {}),
        ...(cardActiveColor ? { '--sidebar-card-active': cardActiveColor } : {}),
        ...(cardLinkColor ? { '--sidebar-card-link': cardLinkColor } : {}),
        ...(cardHoverBg ? { '--sidebar-card-hover': cardHoverBg } : {}),
      } as React.CSSProperties)
    : {}

  return (
    <nav
      className={`sectionNav ${isCard ? `sectionNav--card sectionNav--shadow-${cardShadow}` : ''}`}
      style={cardStyle}
    >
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
        {title || 'Section Navigation'}
      </button>
      {isCard && title && (
        <div className="sectionNav_card-header">
          <span>{title}</span>
        </div>
      )}
      <ul className={`sectionNav_menu ${open ? 'is-open' : ''}`}>
        {links.map((l, i) => (
          <li key={i}>
            <SmartLink href={l.url} newTab={l.isExternal} className={l.isActive ? 'sectionNav_active' : ''}>
              <span>{l.label}</span>
              {isCard && (
                <span className="sectionNav_arrow" aria-hidden="true">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512" width="10" height="10" fill="currentColor">
                    <path d="M278.6 233.4c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L210.7 256 73.4 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160z" />
                  </svg>
                </span>
              )}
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
  const rootRef = useRef<HTMLDivElement>(null)
  // Arrow / dot offsets. The prototype's jQuery (slideHeight() in legacy-functions.js) computed these from
  // the active image's height; the legacy CSS has no other vertical position for them.
  const [pos, setPos] = useState<{ arrows?: number; dots?: number }>({})
  const n = slides.length

  useEffect(() => {
    const root = rootRef.current
    if (!root || n < 2) return
    const measure = () => {
      const img = root.querySelector<HTMLElement>(`.flex-active-slide .${prefix}_image`)
      if (!img || !img.offsetHeight) return
      const h = img.offsetHeight
      const arrow = root.querySelector<HTMLElement>(`.${prefix}_prev`)
      const dots = root.querySelector<HTMLElement>(`.${prefix}_controls`)
      const next = {
        arrows: Math.round((h - (arrow?.offsetHeight || 55)) / 2),
        dots: Math.round(h + (dots?.offsetHeight || 0) * 1.5),
      }
      setPos((p) => (p.arrows === next.arrows && p.dots === next.dots ? p : next))
    }
    measure()
    // Fires when images load and on every resize (all slides are observed; only the active one is measured).
    const ro = new ResizeObserver(measure)
    root.querySelectorAll(`.${prefix}_image`).forEach((el) => ro.observe(el))
    return () => ro.disconnect()
  }, [i, n, prefix])

  if (!n) return null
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
    <div className={rootClass} ref={rootRef} aria-roledescription="carousel">
      {n > 1 && (
      <div className={`${prefix}_navigation`} style={{ display: 'block' }}>
        <a
          href="#"
          role="button"
          className={`${prefix}_prev flex-prev`}
          onClick={go(-1)}
          style={pos.arrows != null ? { top: pos.arrows } : undefined}
        >
          <span className="hidden">{prevLabel}</span>
          <span className={`${prefix}_icon u-icon`}>
            <Svg html={miscIcons.rotatorPrev} />
          </span>
        </a>
        <ol className={`${prefix}_controls u-list`} style={pos.dots != null ? { top: pos.dots } : undefined}>
          {slides.map((_, k) => (
            <li key={k} className={`${prefix}_controlItem`}>
              <a
                className={`${prefix}_controlLink${k === i ? ' flex-active' : ''}`}
                href="#"
                role="button"
                aria-current={k === i}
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
        <a
          href="#"
          role="button"
          className={`${prefix}_next flex-next`}
          onClick={go(1)}
          style={pos.arrows != null ? { top: pos.arrows } : undefined}
        >
          <span className="hidden">{nextLabel}</span>
          <span className={`${prefix}_icon u-icon`}>
            <Svg html={miscIcons.rotatorNext} />
          </span>
        </a>
      </div>
      )}
      <ul className={`${prefix}_slides u-slides u-list`}>
        {slides.map((s, k) => (
          // The legacy CSS hides every `.js .content ..._slide` until jQuery shows one, so the active slide
          // must be shown explicitly.
          <li
            key={k}
            className={`${prefix}_slide u-slide${k === i ? ' flex-active-slide' : ''}`}
            style={{ display: k === i ? 'block' : 'none' }}
            aria-hidden={k === i ? undefined : true}
          >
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
  const anchorRef = useRef<HTMLSpanElement>(null)
  return (
    <>
      <div className="video-grid animate-group">
        {cards.map((c, k) => (
          <div key={k} className="video-grid__item animate animate--stagger animate--slide-in">
            <button
              type="button"
              className="dialog-button video-grid__button"
              onClick={() => c.videoUrl && setActive(c.videoUrl)}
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
      {/* Marker so focus can be returned to the opening card even when the browser
          (e.g. Safari) doesn't focus buttons on click. Its previous sibling is .video-grid. */}
      <span ref={anchorRef} hidden />
      {(() => {
        const card = active ? cards.find((c) => c.videoUrl === active) : undefined
        const embed = active ? toVideoEmbed(active) : undefined
        return (
          <Dialog
            open={!!active}
            onClose={() => setActive(null)}
            label={card?.title}
            closeLabel={closeLabel}
            getReturnFocus={() => {
              const grid = anchorRef.current?.previousElementSibling
              const k = card ? cards.indexOf(card) : -1
              return k >= 0 ? (grid?.querySelectorAll<HTMLElement>('.dialog-button')[k] ?? null) : null
            }}
          >
            {embed && (
              <div className={embed.className}>
                <iframe
                  src={embed.src}
                  title={card?.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}
          </Dialog>
        )
      })()}
    </>
  )
}

/**
 * Map a card's video URL to an embeddable iframe src + the prototype's embed class.
 * YouTube Shorts/watch/youtu.be links become /embed/ URLs (the prototype iframes use
 * youtube.com/embed/ID); Instagram reel/post links (which refuse to be framed directly)
 * become their /embed/ URL. Anything else is used as-is.
 */
function toVideoEmbed(url: string): { src: string; className: string } {
  const yt =
    url.match(/youtube(?:-nocookie)?\.com\/(?:shorts|embed|live)\/([\w-]{6,})/i) ||
    url.match(/youtube\.com\/watch\?(?:.*&)?v=([\w-]{6,})/i) ||
    url.match(/youtu\.be\/([\w-]{6,})/i)
  if (yt) {
    const isShort = !/youtube\.com\/(?:watch|live\/)|youtu\.be\//i.test(url)
    return {
      src: /\/embed\//i.test(url) ? url : `https://www.youtube.com/embed/${yt[1]}`,
      className: isShort ? 'dialog__embed--yt-shorts' : 'dialog__embed--yt',
    }
  }
  const ig = url.match(/instagram\.com\/(reels?|p|tv)\/([\w-]+)/i)
  if (ig) {
    const kind = ig[1].toLowerCase() === 'reels' ? 'reel' : ig[1].toLowerCase()
    return { src: `https://www.instagram.com/${kind}/${ig[2]}/embed/`, className: 'dialog__embed dialog__embed--yt-shorts' }
  }
  return { src: url, className: 'dialog__embed--yt-shorts' }
}

/** Adds enablejsapi=1 to YouTube embeds so the player accepts postMessage play/pause commands. */
const withYouTubeApi = (src: string): { src: string; controllable: boolean } => {
  try {
    const u = new URL(src, 'https://www.youtube.com')
    if (!/(^|\.)youtube(-nocookie)?\.com$/.test(u.hostname) || !u.pathname.startsWith('/embed/')) {
      return { src, controllable: false }
    }
    u.searchParams.set('enablejsapi', '1')
    return { src: u.toString(), controllable: true }
  } catch {
    return { src, controllable: false }
  }
}

/**
 * Landing hero background media (Landing Hero block) with a working pause/play control.
 * Replaces the prototype's `<a id="hero_control" href="#">`, which relied on the YouTube IFrame API script
 * from proto/admissions/index.html. Commands go straight to the player via postMessage instead.
 */
export const LandingHeroMedia: React.FC<{
  kind: 'iframe' | 'video'
  src: string
  poster?: string
  title?: string
  pauseLabel?: string
  playLabel?: string
}> = ({ kind, src, poster, title, pauseLabel, playLabel }) => {
  const [playing, setPlaying] = useState(true)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const embed = kind === 'iframe' ? withYouTubeApi(src) : { src, controllable: true }

  // Uploaded video: start only when the visitor hasn't asked for reduced motion.
  useEffect(() => {
    if (kind !== 'video' || !videoRef.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      videoRef.current.pause()
      setPlaying(false)
    } else {
      videoRef.current.play().catch(() => setPlaying(false))
    }
  }, [kind])

  const toggle = () => {
    const next = !playing
    if (kind === 'iframe') {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: 'command', func: next ? 'playVideo' : 'pauseVideo', args: [] }),
        '*',
      )
    } else if (videoRef.current) {
      if (next) videoRef.current.play().catch(() => setPlaying(false))
      else videoRef.current.pause()
    }
    setPlaying(next)
  }

  return (
    <>
      {embed.controllable && (
        <button
          type="button"
          id="hero_control"
          className={playing ? 'hero_pause' : 'hero_play'}
          onClick={toggle}
          aria-label={playing ? pauseLabel || 'Pause video' : playLabel || 'Play video'}
        />
      )}
      <div className="hero_video">
        {kind === 'iframe' ? (
          <iframe
            ref={iframeRef}
            id="hero_iframe"
            src={embed.src}
            tabIndex={-1}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture"
          />
        ) : (
          <video ref={videoRef} src={src} poster={poster} muted loop playsInline aria-hidden="true" />
        )}
      </div>
    </>
  )
}
