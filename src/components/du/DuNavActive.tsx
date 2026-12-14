'use client'
/**
 * Syncs `.is-current` on the top navbar item (including dropdown/mega-menu parents)
 * with the active Next.js pathname across client-side navigations.
 */
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

const norm = (p: string) => (p === '/' ? '/' : p.replace(/\/+$/, ''))

export function DuNavActive() {
  const pathname = usePathname() || '/'

  useEffect(() => {
    const target = norm(pathname)
    const items = document.querySelectorAll<HTMLLIElement>('.navrow__menus > li')
    items.forEach((li) => {
      const trigger = li.querySelector<HTMLElement>(':scope > a, :scope > button')
      if (!trigger) return
      trigger.classList.remove('is-current')
      const links = li.querySelectorAll<HTMLAnchorElement>('a[href]')
      for (const a of links) {
        const href = a.getAttribute('href') || ''
        if (!href.startsWith('/')) continue
        if (norm(href.split('?')[0]) === target) {
          trigger.classList.add('is-current')
          break
        }
      }
    })
  }, [pathname])

  return null
}
