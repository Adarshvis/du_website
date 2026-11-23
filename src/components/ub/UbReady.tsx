'use client'
/**
 * Tells public/ub-assets/ub.js that React has hydrated (and re-signals after every client-side
 * navigation), so scroll-reveal only marks sections afterwards. Marking them earlier would change
 * attributes React is about to hydrate (hydration mismatch).
 */
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

export function UbReady() {
  const pathname = usePathname()
  useEffect(() => {
    const w = window as unknown as { __ubReady?: boolean; ubWatch?: () => void }
    w.__ubReady = true
    w.ubWatch?.()
  }, [pathname])
  return null
}
