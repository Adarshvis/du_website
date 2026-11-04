'use client'

import React, { useRef, useState, useEffect } from 'react'
import Link from 'next/link'

export type HeroVideoProps = {
  heading?: string
  subheadline?: string
  videoSrc?: string
  posterSrc?: string
  description?: string
  primaryButtonText?: string
  primaryButtonUrl?: string
  secondaryButtonText?: string
  secondaryButtonUrl?: string
  playLabel?: string
  pauseLabel?: string
  className?: string
  style?: React.CSSProperties
}

const ARROW = (
  <span className="arrow-link__icon u-icon">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
      <path fill="currentColor" d="M566.6 342.6C579.1 330.1 579.1 309.8 566.6 297.3L406.6 137.3C394.1 124.8 373.8 124.8 361.3 137.3C348.8 149.8 348.8 170.1 361.3 182.6L466.7 288L96 288C78.3 288 64 302.3 64 320C64 337.7 78.3 352 96 352L466.7 352L361.3 457.4C348.8 469.9 348.8 490.2 361.3 502.7C373.8 515.2 394.1 515.2 406.6 502.7L566.6 342.7z" />
    </svg>
  </span>
)

const HeroLink: React.FC<{ text?: string; url?: string }> = ({ text, url }) =>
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

export const HeroVideo: React.FC<HeroVideoProps> = ({
  heading,
  subheadline,
  videoSrc,
  posterSrc,
  description,
  primaryButtonText,
  primaryButtonUrl,
  secondaryButtonText,
  secondaryButtonUrl,
  playLabel,
  pauseLabel,
  className = '',
  style,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (videoRef.current && !reducedMotion) {
      videoRef.current.play().then(() => {
        setIsPlaying(true)
      }).catch(() => {
        setIsPlaying(false)
      })
    }
  }, [])

  const togglePlay = () => {
    if (!videoRef.current) return
    if (isPlaying) {
      videoRef.current.pause()
      setIsPlaying(false)
    } else {
      videoRef.current.play().then(() => {
        setIsPlaying(true)
      })
    }
  }

  return (
    <div id="hero" className={`hero ${className}`.trim()} style={style}>
      <div id="hero-controls" className="hero__controls">
        <button
          type="button"
          id="hero-play-pause"
          className={`hero__play-pause ${isPlaying ? 'hero__pause' : 'hero__play'}`}
          onClick={togglePlay}
          aria-label={isPlaying ? pauseLabel : playLabel}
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

      <video
        ref={videoRef}
        id="hero-video"
        className="hero__video"
        poster={posterSrc}
        muted
        loop
        playsInline
      >
        {videoSrc && <source id="hero-video-source" src={videoSrc} type="video/mp4" />}
      </video>

      {description && <span className="u-hidden">{description}</span>}

      <div id="hero-content" className="hero__content container px-4">
        <h1 className="hero__heading">{heading}</h1>
        {subheadline && <p className="hero__text">{subheadline}</p>}
        {primaryButtonText && primaryButtonUrl && (
          <div className="hero__links">
            <div>
              <Link className="arrow-link" href={primaryButtonUrl}>
                <span className="arrow-link__content">
                  <span className="arrow-link__text">{primaryButtonText}</span>
                  <span className="arrow-link__icon u-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                      <path fill="currentColor" d="M566.6 342.6C579.1 330.1 579.1 309.8 566.6 297.3L406.6 137.3C394.1 124.8 373.8 124.8 361.3 137.3C348.8 149.8 348.8 170.1 361.3 182.6L466.7 288L96 288C78.3 288 64 302.3 64 320C64 337.7 78.3 352 96 352L466.7 352L361.3 457.4C348.8 469.9 348.8 490.2 361.3 502.7C373.8 515.2 394.1 515.2 406.6 502.7L566.6 342.7z" />
                    </svg>
                  </span>
                </span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

