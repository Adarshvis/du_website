'use client'
/**
 * Template 5 (du) "Back to top" button, bottom right (the accessibility button sits bottom left).
 * It appears while the visitor scrolls (once past the first screen-ful) and fades away after
 * 2.5 seconds without scrolling, unless the pointer or keyboard focus is on it. A lavender ring around it fills up as they read
 * down the page, so it also shows how close the end of the page is. A click scrolls to the top
 * (smoothly, unless the visitor has asked for reduced motion) and moves keyboard focus to the
 * skip link, so keyboard and screen-reader users start again from the top too.
 */
import React, { useEffect, useRef, useState } from 'react'

const R = 22 // ring radius in a 48×48 box
const C = 2 * Math.PI * R

export function DuToTop() {
  const [shown, setShown] = useState(false)
  const [held, setHeld] = useState(false) // pointer over it, or keyboard focus on it
  const ring = useRef<SVGCircleElement>(null)

  useEffect(() => {
    let raf = 0
    let idle = 0
    const update = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      if (ring.current) ring.current.style.strokeDashoffset = String(C * (1 - p))
      const past = window.scrollY > 400
      setShown(past)
      window.clearTimeout(idle)
      if (past) idle = window.setTimeout(() => setShown(false), 2500)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
      window.clearTimeout(idle)
    }
  }, [])

  const toTop = () => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' })
    const skip = document.querySelector<HTMLElement>('a.skip')
    skip?.focus({ preventScroll: true })
  }

  const visible = shown || held
  return (
    <button
      type="button"
      className={`to-top${visible ? ' is-shown' : ''}`}
      onClick={toTop}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      aria-label="Back to top"
    >
      <svg className="to-top__ring" viewBox="0 0 48 48" aria-hidden="true">
        <circle className="to-top__track" cx="24" cy="24" r={R} />
        <circle ref={ring} className="to-top__bar" cx="24" cy="24" r={R} strokeDasharray={C} strokeDashoffset={C} />
      </svg>
      <svg className="to-top__arrow" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path d="M6 15l6-6 6 6" />
      </svg>
    </button>
  )
}
