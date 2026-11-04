'use client'

import React, { useEffect } from 'react'
import { usePathname } from 'next/navigation'

export const ScrollAnimator: React.FC = () => {
  const pathname = usePathname()

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const checkElements = () => {
      const elements = document.querySelectorAll('.animate:not(.animate-trigger)')
      const windowHeight = window.innerHeight

      elements.forEach((el) => {
        if (reducedMotion) {
          el.classList.add('animate-trigger')
          return
        }
        const rect = el.getBoundingClientRect()
        // Trigger animation when element top enters the viewport
        if (rect.top <= windowHeight - 80) {
          el.classList.add('animate-trigger')
        }
      })
    }

    const initInteractive = () => {
      // @ts-expect-error jQuery might be loaded via script tag
      const $ = window.jQuery
      if ($) {
        try {
          if (typeof $.fn.collapsible === 'function') {
            $('.toggle:not(.collapsible-heading)').collapsible()
          }
        } catch {
          // Ignore
        }
      }
    }

    // Run on initial mount and route changes
    checkElements()
    initInteractive()

    // Listen to scroll and resize
    window.addEventListener('scroll', checkElements, { passive: true })
    window.addEventListener('resize', checkElements, { passive: true })

    // Observe DOM changes for dynamically loaded blocks to trigger scroll animations
    const observer = new MutationObserver(() => {
      checkElements()
    })
    observer.observe(document.body, { childList: true, subtree: true })

    return () => {
      window.removeEventListener('scroll', checkElements)
      window.removeEventListener('resize', checkElements)
      observer.disconnect()
    }
  }, [pathname])

  return null
}


