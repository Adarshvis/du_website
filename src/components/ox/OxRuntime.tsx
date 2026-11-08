'use client'
/**
 * Mounts the Template 2 behaviours (./runtime.ts — port of proto-ox main.js + utility.js).
 * Header behaviours are initialised once; page behaviours are re-initialised on every route
 * change (pathname / search params), so menus, carousels, accordions, tabs, filters, reveal,
 * lightbox and forms work after Next.js client-side navigation too.
 */
import { useEffect, useRef } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { initHeader, initPage, type HeaderController } from './runtime'

export function OxRuntime() {
  const pathname = usePathname()
  const search = useSearchParams()
  const header = useRef<HeaderController | null>(null)

  useEffect(() => {
    document.documentElement.classList.remove('no-js')
    document.documentElement.classList.add('js')
    header.current = initHeader()
    return () => {
      header.current?.cleanup()
      header.current = null
    }
  }, [])

  useEffect(() => {
    header.current?.closePanels()
    header.current?.refresh()
    const cleanup = initPage(document)
    return cleanup
  }, [pathname, search])

  return null
}
