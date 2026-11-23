'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Img, mediaUrl, mediaStaticUrl, isVideo, type Any } from '../lib'

function formatEmbedUrl(url?: string | null): string | null {
  if (!url || typeof url !== 'string') return null
  const trimmed = url.trim()

  // YouTube match
  const yt = trimmed.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/)
  if (yt) {
    const id = yt[1]
    return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&showinfo=0&rel=0&iv_load_policy=3&playsinline=1`
  }

  // Vimeo match
  const vm = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vm) {
    const id = vm[1]
    return `https://player.vimeo.com/video/${id}?autoplay=1&muted=1&loop=1&background=1&controls=0`
  }

  return trimmed
}

export interface OxHeroMediaProps {
  block: Any
  defaultImage?: unknown
}

interface VideoSourceInfo {
  url: string
  staticUrl?: string
  mediaDoc?: Any
}

function resolveVideoSource(raw: unknown): VideoSourceInfo | null {
  if (!raw) return null
  if (typeof raw === 'string') {
    const trimmed = raw.trim()
    if (!trimmed) return null
    return { url: trimmed, staticUrl: trimmed }
  }
  if (typeof raw === 'object') {
    const d = raw as Any
    const url = d.url || ''
    const staticUrl = mediaStaticUrl(raw)
    if (url || staticUrl) {
      return { url, staticUrl, mediaDoc: d }
    }
  }
  return null
}

export function OxHeroVideo({
  primarySrc,
  fallbackSrc,
  poster,
  autoplay = true,
  loop = true,
  muted = true,
  controls = false,
}: {
  primarySrc: string
  fallbackSrc?: string
  poster?: string
  autoplay?: boolean
  loop?: boolean
  muted?: boolean
  controls?: boolean
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(autoplay)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    // Ensure DOM properties are set (React 19 hydration safe)
    video.defaultMuted = muted
    video.muted = muted

    if (autoplay) {
      const playPromise = video.play()
      if (playPromise !== undefined) {
        playPromise
          .then(() => setIsPlaying(true))
          .catch(() => {
            // Autoplay policy prevented playback, ensure muted and retry
            video.muted = true
            video.play()
              .then(() => setIsPlaying(true))
              .catch(() => setIsPlaying(false))
          })
      }
    }

    const onPlay = () => setIsPlaying(true)
    const onPause = () => setIsPlaying(false)
    video.addEventListener('play', onPlay)
    video.addEventListener('pause', onPause)
    return () => {
      video.removeEventListener('play', onPlay)
      video.removeEventListener('pause', onPause)
    }
  }, [primarySrc, fallbackSrc, autoplay, muted])

  const togglePlay = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      video.play()
        .then(() => setIsPlaying(true))
        .catch(() => {})
    } else {
      video.pause()
      setIsPlaying(false)
    }
  }, [])

  return (
    <div
      className="c-hero__video-wrap"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'hidden' }}
    >
      <video
        ref={videoRef}
        className="c-hero__video"
        poster={poster || undefined}
        autoPlay={autoplay}
        loop={loop}
        muted={muted}
        playsInline
        controls={controls}
        preload="metadata"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: 1,
        }}
      >
        {primarySrc && <source src={primarySrc} type="video/mp4" />}
        {fallbackSrc && fallbackSrc !== primarySrc && <source src={fallbackSrc} type="video/mp4" />}
      </video>

      {!controls && (
        <button
          type="button"
          className={`c-hero__play-toggle ${isPlaying ? 'is-playing' : 'is-paused'}`}
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause background video' : 'Play background video'}
          title={isPlaying ? 'Pause video' : 'Play video'}
          style={{
            position: 'absolute',
            right: '1.5rem',
            bottom: '1.5rem',
            zIndex: 25,
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            background: 'rgba(0, 0, 0, 0.55)',
            border: '2px solid rgba(255, 255, 255, 0.75)',
            color: '#fff',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backdropFilter: 'blur(6px)',
            transition: 'background 0.2s, transform 0.2s',
          }}
        >
          {isPlaying ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ transform: 'translateX(1px)' }}>
              <polygon points="7,4 20,12 7,20" />
            </svg>
          )}
        </button>
      )}
    </div>
  )
}

export function OxHeroMedia({ block: b, defaultImage }: OxHeroMediaProps) {
  const mediaType = b.mediaType || 'image'
  const image = b.image || defaultImage
  const mobileImage = b.mobileImage

  // Check if any provided media is a video
  const videoFileSrc = resolveVideoSource(b.videoFile)
  const videoUrlSrc = resolveVideoSource(b.videoUrl)
  const imageIsVid = isVideo(image)
  const imageSrc = resolveVideoSource(image)
  const defaultIsVid = isVideo(defaultImage)
  const defaultSrc = resolveVideoSource(defaultImage)

  // Determine active video source (prioritizing videoFile, videoUrl, then image upload if video or mediaType='video')
  let activeVideo: VideoSourceInfo | null = null
  let posterSrc: string = ''

  if (mediaType === 'video') {
    if (videoFileSrc) {
      activeVideo = videoFileSrc
      posterSrc = (!imageIsVid && image) ? mediaUrl(image) : ''
    } else if (videoUrlSrc) {
      activeVideo = videoUrlSrc
      posterSrc = (!imageIsVid && image) ? mediaUrl(image) : ''
    } else if (imageSrc) {
      activeVideo = imageSrc
      posterSrc = ''
    } else if (defaultSrc && defaultIsVid) {
      activeVideo = defaultSrc
      posterSrc = ''
    }
  } else if (imageIsVid && imageSrc) {
    // Auto-detect video uploaded into standard image field
    activeVideo = imageSrc
    posterSrc = ''
  } else if (defaultIsVid && defaultSrc) {
    activeVideo = defaultSrc
    posterSrc = ''
  }

  // 1. VIDEO (Self-hosted or direct file URL)
  if (activeVideo) {
    const primary = activeVideo.staticUrl || activeVideo.url
    const fallback = activeVideo.url

    return (
      <OxHeroVideo
        primarySrc={primary}
        fallbackSrc={fallback}
        poster={posterSrc || undefined}
        autoplay={b.videoAutoplay !== false}
        loop={b.videoLoop !== false}
        muted={b.videoMuted !== false}
        controls={Boolean(b.videoControls)}
      />
    )
  }

  // 2. EXTERNAL VIDEO (YouTube / Vimeo embed)
  if (mediaType === 'external_video') {
    const embedSrc = formatEmbedUrl(b.embedUrl)

    if (embedSrc) {
      return (
        <div
          className="c-hero__embed-wrap"
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'hidden',
            pointerEvents: 'none',
          }}
        >
          <iframe
            src={embedSrc}
            title="Background video"
            allow="autoplay; fullscreen; picture-in-picture"
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: '100vw',
              height: '56.25vw',
              minHeight: '100%',
              minWidth: '177.77%',
              transform: 'translate(-50%, -50%)',
              border: 'none',
            }}
          />
        </div>
      )
    }

    return <Img media={image} size="hero" />
  }

  // 3. IMAGE CAROUSEL / SLIDESHOW
  if (mediaType === 'carousel' && Array.isArray(b.carouselSlides) && b.carouselSlides.length > 0) {
    return (
      <OxHeroCarousel
        slides={b.carouselSlides}
        interval={Math.max(2, Number(b.slideInterval) || 6) * 1000}
        transition={b.carouselTransition || 'fade'}
      />
    )
  }

  // 4. IMAGE (Standard image with optional mobile portrait override)
  if (mobileImage) {
    const mobUrl = mediaUrl(mobileImage)
    if (mobUrl) {
      return (
        <picture style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <source media="(max-width: 767px)" srcSet={mobUrl} />
          <Img media={image} size="hero" />
        </picture>
      )
    }
  }

  return <Img media={image} size="hero" />
}

function OxHeroCarousel({
  slides,
  interval,
  transition = 'fade',
}: {
  slides: Any[]
  interval: number
  transition?: 'fade' | 'slide'
}) {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    if (slides.length <= 1) return
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length)
    }, interval)
    return () => clearInterval(timer)
  }, [slides.length, interval])

  return (
    <div className="c-hero__carousel" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      {slides.map((s, idx) => {
        const isActive = idx === current
        return (
          <div
            key={s.id || idx}
            className={`c-hero__carousel-slide ${isActive ? 'is-active' : ''}`}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              opacity: isActive ? 1 : 0,
              transition: transition === 'fade' ? 'opacity 1s ease-in-out' : 'transform 0.8s ease-in-out, opacity 0.8s ease-in-out',
              pointerEvents: isActive ? 'auto' : 'none',
            }}
          >
            <Img media={s.slideImage || s.image} size="hero" />
          </div>
        )
      })}
    </div>
  )
}
