/**
 * Template 5 (du) page shell: optional breadcrumb → <main> (blocks) → runtime enhancements.
 */
import React from 'react'
import { DuBlocks } from './DuBlocks'
import { DuRuntime } from './DuRuntime'
import { A, arr, str, type Any } from './lib'

export function Breadcrumb({ items }: { items: { label: string; url?: string }[] }) {
  if (!items.length) return null
  return (
    <nav className="du-breadcrumb" aria-label="Breadcrumb">
      <div className="wrap">
        <ol>
          {items.map((c, i) => (
            <li key={i}>{c.url && i < items.length - 1 ? <A href={c.url}>{c.label}</A> : <span aria-current="page">{c.label}</span>}</li>
          ))}
        </ol>
      </div>
    </nav>
  )
}

export function DuPage({ page, path }: { page: Any; path: string }) {
  const crumbs = arr<{ label: string; url?: string }>(page?.breadcrumbs).filter((c) => str(c?.label))
  const isHome = path === '/' || path === '/home'
  const blocks = arr(page?.layout)
  const hasHeroSrTitle = blocks.some((b: Any) => b?.blockType === 'duHero' && str(b?.srTitle))
  return (
    <>
      <Breadcrumb items={crumbs} />
      <main id="main" tabIndex={-1} className={isHome ? undefined : 'du-interior'}>
        {isHome && !hasHeroSrTitle ? (
          <h1 className="sr">
            University of Delhi — <span lang="hi">दिल्ली विश्वविद्यालय</span>
          </h1>
        ) : null}
        <DuBlocks blocks={blocks} />
      </main>
      <DuRuntime />
    </>
  )
}
