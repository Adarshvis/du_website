'use client'
/**
 * Mounts the Template 4 behaviours (./runtime.ts — port of proto-ox main.js + utility.js).
 *  - <UqHeaderRuntime/> (layout): header panels, mega menu, sticky header — initialised once.
 *  - <UqPageRuntime/> (rendered by every ox page AFTER its content): accordions, tabs, carousels,
 *    filters, reveal, lightbox, forms… Because it lives in the page segment, its effect runs once
 *    that segment has hydrated (streamed content included) and again on every client-side
 *    navigation (pathname / search params), with full cleanup in between.
 */
import { useEffect } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { initHeader, initPage, type HeaderController } from './runtime'
import { initExtras } from './runtime-extras'

let header: HeaderController | null = null

export function UqHeaderRuntime() {
  useEffect(() => {
    document.documentElement.classList.remove('no-js')
    document.documentElement.classList.add('js')
    header = initHeader()
    return () => {
      header?.cleanup()
      header = null
    }
  }, [])
  return null
}

export function UqPageRuntime() {
  const pathname = usePathname()
  const search = useSearchParams()
  const key = `${pathname}?${search?.toString() || ''}`
  useEffect(() => {
    header?.closePanels()
    header?.refresh()
    const base = initPage(document)
    const extras = initExtras(document)
    return () => {
      extras()
      base()
    }
  }, [key])
  return null
}
