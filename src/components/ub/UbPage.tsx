import React from 'react'
import { UbBlocks, isFlushTop } from './blocks'
import { Crumbs, arr, type Any } from './parts'

type SP = Record<string, string | string[] | undefined>

/** A Template 3 page (own `ub-pages` doc or a page translated from another template). */
export function UbPage({ page, path, searchParams }: { page: Any; path: string; searchParams: SP }) {
  const blocks = arr(page?.layout)
  const flush = path === '/' || isFlushTop(blocks[0])
  const crumbs = arr(page?.breadcrumbs).length ? arr(page.breadcrumbs) : [{ label: page?.title }]
  return (
    <main id="main" tabIndex={-1} className={flush ? 'ub-main ub-main--flush' : 'ub-main'}>
      {!flush && (
        <div className="ub-wrap ub-crumbrow">
          <Crumbs items={crumbs} />
        </div>
      )}
      <UbBlocks blocks={blocks} ctx={{ path, title: page?.title || '', searchParams, uid: 'b' }} />
    </main>
  )
}
