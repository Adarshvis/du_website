'use client'
/**
 * Tells public/ub-assets/ub.js that React has hydrated (and re-signals after every client-side
 * navigation), so scroll-reveal only marks sections afterwards. Marking them earlier would change
 * attributes React is about to hydrate (hydration mismatch).
 */
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/** Current section: the top-bar item whose links include this page gets `is-current` (buffalo.edu shows
 * the active section as a lighter tab). Longest matching link wins. Runs after hydration only. */
function markCurrentSection(pathname: string) {
  const here = pathname.replace(/\/+$/, '') || '/'
  let best: Element | null = null
  let bestLen = 0
  document.querySelectorAll('.ub-nav__item').forEach((item) => {
    item.classList.remove('is-current')
    if (here === '/') return
    item.querySelectorAll('a[href]').forEach((a) => {
      const p = (a.getAttribute('href') || '').replace(/^https?:\/\/[^/]+/, '').split(/[?#]/)[0].replace(/\/+$/, '')
      if (!p.startsWith('/') || p === '/') return
      if ((here === p || here.startsWith(p + '/')) && p.length > bestLen) {
        best = item
        bestLen = p.length
      }
    })
  })
  ;(best as Element | null)?.classList.add('is-current')
}

export function UbReady() {
  const pathname = usePathname()
  useEffect(() => {
    const w = window as unknown as { __ubReady?: boolean; ubWatch?: () => void }
    w.__ubReady = true
    w.ubWatch?.()
    markCurrentSection(pathname)
  }, [pathname])
  return null
}
