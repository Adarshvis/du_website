import React from 'react'
import { UbBlocks, isFlushTop } from './blocks'
import { Crumbs, arr, type Any } from './parts'
import { withoutMissingMedia } from '@/lib/unique-media'

type SP = Record<string, string | string[] | undefined>

/** A Template 3 page (own `ub-pages` doc or a page translated from another template). */
export function UbPage({ page: rawPage, path, searchParams }: { page: Any; path: string; searchParams: SP }) {
  // uploads whose file is missing on disk are dropped, so blocks fall back instead of showing broken images
  const page = withoutMissingMedia(rawPage)
  const isHome = path === '/' || path === '/home'
  // "Homepage" is always the first crumb, so drop data crumbs for the home page (incl. a translated "USF Home")
  const isHomeCrumb = (c: Any) => /^(du|usf)?\s*home(page)?$/i.test(String(c?.label || '').trim()) || ['/', '/home'].includes(String(c?.url || '').replace(/\/+$/, '') || (c?.url ? '/' : ''))
  const own = arr(page?.breadcrumbs).filter((c: Any) => c?.label && !isHomeCrumb(c))
  const crumbs = own.length ? own : [{ label: page?.title }]
  const blocks = arr(page?.layout).map((b: Any) =>
    // a side menu titled with the generic "Secondary Navigation" is titled with its section instead
    b?.blockType === 'ubColumns' && /^(secondary navigation|(du|usf)\s*home)$/i.test(String(b?.nav?.title || '').trim())
      ? { ...b, nav: { ...b.nav, title: (crumbs.length > 1 ? crumbs[0]?.label : page?.title) || '' } }
      : b,
  )
  const flush = isHome || isFlushTop(blocks[0])
  return (
    <main id="main" tabIndex={-1} className={flush ? 'ub-main ub-main--flush' : 'ub-main'}>
      {!isHome && (
        // buffalo.edu shows "Homepage › Section › Page" under the bar on every inner page
        <div className={flush ? 'ub-crumbbar' : 'ub-wrap ub-crumbrow'}>
          {flush ? (
            <div className="ub-wrap">
              <Crumbs items={crumbs} />
            </div>
          ) : (
            <Crumbs items={crumbs} />
          )}
        </div>
      )}
      <UbBlocks blocks={blocks} ctx={{ path, title: page?.title || '', searchParams, uid: 'b' }} />
    </main>
  )
}
