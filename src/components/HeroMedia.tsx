'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'

export type HeroHeight = 'full' | 'large' | 'medium' | 'compact'
export type HeroPosition = 'center' | 'top' | 'bottom' | 'left' | 'right'

export type HeroSlide = {
  /** Resolved image URL (already normalised by the caller). */
  src: string
  alt?: string
  position?: HeroPosition | null
  heading?: string | null
  text?: string | null
  linkLabel?: string | null
  linkUrl?: string | null
}

export type HeroMediaProps = {
  mediaType?: 'video' | 'carousel' | null
  heading?: string
  subheadline?: string
  videoSrc?: string
  posterSrc?: string
  posterAlt?: string
  /** Visually hidden description of the video. */
  description?: string
  primaryButtonText?: string
  primaryButtonUrl?: string
  secondaryButtonText?: string
  secondaryButtonUrl?: string
  playLabel?: string
  pauseLabel?: string
  slides?: HeroSlide[]
  /** Seconds between slides (clamped 3-20, default 6). */
  slideInterval?: number | null
  heroHeight?: HeroHeight | null
  /** object-position of the video / poster fallback. */
  mediaPosition?: 'center' | 'top' | 'bottom' | null
  className?: string
  style?: React.CSSProperties
}

const HEIGHTS = new Set<HeroHeight>(['full', 'large', 'medium', 'compact'])
const OBJECT_POSITION: Record<HeroPosition, string> = {
  center: '50% 50%',
  top: '50% 0%',
  bottom: '50% 100%',
  left: '0% 50%',
  right: '100% 50%',
}
const objPos = (p?: string | null) => OBJECT_POSITION[(p as HeroPosition) || 'center'] || OBJECT_POSITION.center

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const ARROW = (
  <span className="arrow-link__icon u-icon">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
      <path fill="currentColor" d="M566.6 342.6C579.1 330.1 579.1 309.8 566.6 297.3L406.6 137.3C394.1 124.8 373.8 124.8 361.3 137.3C348.8 149.8 348.8 170.1 361.3 182.6L466.7 288L96 288C78.3 288 64 302.3 64 320C64 337.7 78.3 352 96 352L466.7 352L361.3 457.4C348.8 469.9 348.8 490.2 361.3 502.7C373.8 515.2 394.1 515.2 406.6 502.7L566.6 342.7z" />
    </svg>
  </span>
)

const HeroLink: React.FC<{ text?: string | null; url?: string | null }> = ({ text, url }) =>
  text && url ? (
    <div>
      <Link className="arrow-link" href={url}>
        <span className="arrow-link__content">
          <span className="arrow-link__text">{text}</span>
          {ARROW}
        </span>
      </Link>
    </div>
  ) : null

const PlayPauseButton: React.FC<{
  playing: boolean
  onClick: () => void
  playLabel: string
  pauseLabel: string
  controls?: string
}> = ({ playing, onClick, playLabel, pauseLabel, controls }) => (
  <div id="hero-controls" className="hero__controls">
    <button
      type="button"
      id="hero-play-pause"
      className={`hero__play-pause ${playing ? 'hero__pause' : 'hero__play'}`}
      onClick={onClick}
      aria-label={playing ? pauseLabel : playLabel}
      aria-controls={controls}
    >
      <span className="play-icon u-icon">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
          <path fill="currentColor" d="M187.2 100.9C174.8 94.1 159.8 94.4 147.6 101.6C135.4 108.8 128 121.9 128 136L128 504C128 518.1 135.5 531.2 147.6 538.4C159.7 545.6 174.8 545.9 187.2 539.1L523.2 355.1C536 348.1 544 334.6 544 320C544 305.4 536 291.9 523.2 284.9L187.2 100.9z" />
        </svg>
      </span>
      <span className="pause-icon u-icon">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
          <path fill="currentColor" d="M176 96C149.5 96 128 117.5 128 144L128 496C128 522.5 149.5 544 176 544L240 544C266.5 544 288 522.5 288 496L288 144C288 117.5 266.5 96 240 96L176 96zM400 96C373.5 96 352 117.5 352 144L352 496C352 522.5 373.5 544 400 544L464 544C490.5 544 512 522.5 512 496L512 144C512 117.5 490.5 96 464 96L400 96z" />
        </svg>
      </span>
    </button>
  </div>
)

/**
 * Homepage hero (`#hero.hero`): full-bleed background video OR a cross-fading image carousel,
 * with the 55% black overlay, centered heading/subtext/arrow links and the round play/pause button.
 */
export const HeroMedia: React.FC<HeroMediaProps> = ({
  mediaType,
  heading,
  subheadline,
  videoSrc,
  posterSrc,
  posterAlt = '',
  description,
  primaryButtonText,
  primaryButtonUrl,
  secondaryButtonText,
  secondaryButtonUrl,
  playLabel,
  pauseLabel,
  slides = [],
  slideInterval,
  heroHeight,
  mediaPosition,
  className = '',
  style,
}) => {
  const validSlides = slides.filter((s) => s && s.src)
  const count = validSlides.length
  // Carousel with no usable slides falls back to video (if any) or the poster as a static background.
  const mode: 'carousel' | 'video' | 'image' | 'none' =
    mediaType === 'carousel' && count > 0 ? 'carousel' : videoSrc ? 'video' : posterSrc ? 'image' : 'none'
  const rotating = mode === 'carousel' && count > 1
  const intervalMs = Math.min(20, Math.max(3, Number(slideInterval) || 6)) * 1000
  const height = heroHeight && HEIGHTS.has(heroHeight) ? heroHeight : 'full'

  const rootRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  /** User intent: video playing / carousel auto-rotating. Starts false; enabled on mount unless reduced motion. */
  const [playing, setPlaying] = useState(false)
  const [active, setActive] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)

  /* ---------------- video */
  useEffect(() => {
    if (mode !== 'video' || !videoRef.current || prefersReducedMotion()) return
    videoRef.current
      .play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false))
  }, [mode])

  /* ---------------- carousel */
  useEffect(() => {
    if (rotating && !prefersReducedMotion()) setPlaying(true)
  }, [rotating])

  const current = count > 0 ? active % count : 0
  const running = rotating && playing && !hovered && !focused

  useEffect(() => {
    if (!running) return
    const t = window.setTimeout(() => setActive((a) => (a + 1) % count), intervalMs)
    return () => window.clearTimeout(t)
  }, [running, current, count, intervalMs])

  const togglePlay = useCallback(() => {
    if (mode === 'video') {
      const v = videoRef.current
      if (!v) return
      if (playing) {
        v.pause()
        setPlaying(false)
      } else {
        v.play()
          .then(() => setPlaying(true))
          .catch(() => setPlaying(false))
      }
      return
    }
    setPlaying((p) => !p)
  }, [mode, playing])

  const onFocus = () => setFocused(true)
  const onBlur = (e: React.FocusEvent) => {
    if (!rootRef.current?.contains(e.relatedTarget as Node | null)) setFocused(false)
  }

  /* ---------------- content (single h1; text follows the active slide when it has its own) */
  const slide = mode === 'carousel' ? validSlides[current] : undefined
  const h = slide?.heading || heading
  const sub = slide?.text || subheadline
  const slideLink = slide?.linkLabel && slide?.linkUrl
  const labels = {
    play: playLabel || (mode === 'video' ? 'Play background video' : 'Start slideshow'),
    pause: pauseLabel || (mode === 'video' ? 'Pause background video' : 'Pause slideshow'),
  }

  const rootClass = [
    'hero',
    `hero--h-${height}`,
    mode === 'carousel' ? 'hero--carousel' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const carouselProps = rotating
    ? {
        role: 'region',
        'aria-roledescription': 'carousel',
        'aria-label': heading || h || 'Featured',
        onMouseEnter: () => setHovered(true),
        onMouseLeave: () => setHovered(false),
        onFocus,
        onBlur,
      }
    : {}

  return (
    <div id="hero" ref={rootRef} className={rootClass} style={style} {...carouselProps}>
      {(mode === 'video' || rotating) && (
        <PlayPauseButton
          playing={playing}
          onClick={togglePlay}
          playLabel={labels.play}
          pauseLabel={labels.pause}
          controls={mode === 'video' ? 'hero-video' : 'hero-slides'}
        />
      )}

      {mode === 'video' && (
        <video
          ref={videoRef}
          id="hero-video"
          className="hero__video"
          poster={posterSrc}
          style={{ objectPosition: objPos(mediaPosition) }}
          preload="metadata"
          muted
          loop
          playsInline
        >
          <source id="hero-video-source" src={videoSrc} type="video/mp4" />
        </video>
      )}

      {mode === 'image' && (
        <img
          className="hero__slide"
          src={posterSrc}
          alt={posterAlt}
          style={{ objectPosition: objPos(mediaPosition) }}
          fetchPriority="high"
        />
      )}

      {mode === 'carousel' && (
        <div id="hero-slides" className="hero__slides">
          {validSlides.map((s, i) => {
            const isActive = i === current
            return (
              <div
                key={i}
                className={`hero__slide-group${isActive ? ' is-active' : ''}`}
                role={rotating ? 'group' : undefined}
                aria-roledescription={rotating ? 'slide' : undefined}
                aria-label={rotating ? `${i + 1} of ${count}` : undefined}
                aria-hidden={isActive ? undefined : true}
              >
                <img
                  className={`hero__slide${isActive ? ' is-active' : ''}`}
                  src={s.src}
                  alt={s.alt || ''}
                  style={{ objectPosition: objPos(s.position) }}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  fetchPriority={i === 0 ? 'high' : undefined}
                  decoding="async"
                />
              </div>
            )
          })}
        </div>
      )}

      {mode === 'video' && description && <span className="u-hidden">{description}</span>}

      <div
        id="hero-content"
        className="hero__content container px-4"
        aria-live={rotating ? (running ? 'off' : 'polite') : undefined}
      >
        <h1 className="hero__heading">{h}</h1>
        {sub && <p className="hero__text">{sub}</p>}
        {slideLink ? (
          <div className="hero__links">
            <HeroLink text={slide!.linkLabel} url={slide!.linkUrl} />
          </div>
        ) : (
          ((primaryButtonText && primaryButtonUrl) || (secondaryButtonText && secondaryButtonUrl)) && (
            <div className="hero__links">
              <HeroLink text={primaryButtonText} url={primaryButtonUrl} />
              <HeroLink text={secondaryButtonText} url={secondaryButtonUrl} />
            </div>
          )
        )}
      </div>

      {rotating && (
        <div className="hero__dots" role="group" aria-label="Choose slide">
          {validSlides.map((_, i) => (
            <button
              key={i}
              type="button"
              className={`hero__dot${i === current ? ' is-active' : ''}`}
              aria-label={`Show slide ${i + 1} of ${count}`}
              aria-current={i === current ? 'true' : undefined}
              aria-controls="hero-slides"
              onClick={() => setActive(i)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default HeroMedia
