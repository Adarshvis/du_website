'use client'
/**
 * Loads /du-assets/js/du.js once on the client (carousel, tabs, notices show-more, college filter,
 * sticky nav, text-size and contrast controls). The script is a self-invoking IIFE, so it is added
 * after hydration and removed on unmount to avoid double-binding during client navigation.
 */
import { useEffect } from 'react'

export function DuRuntime() {
  useEffect(() => {
    const s = document.createElement('script')
    s.src = '/du-assets/js/du.js?v=13'
    s.defer = true
    document.body.appendChild(s)
    return () => {
      ;(window as unknown as { __duCleanup?: () => void }).__duCleanup?.()
      s.remove()
    }
  }, [])
  return null
}
