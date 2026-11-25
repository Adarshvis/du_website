/**
 * Template 4 page shell (proto-ox DESIGN.md §1.2): breadcrumb → <main> (blocks, watermark right
 * after the first block / hero) → feedback band (interior pages only).
 */
import React from 'react'
import { PageRuntime } from './PageRuntime'
import { getUqThemeSettings } from '@/lib/unique'
import { withoutMissingMedia } from '@/lib/unique-media'
import { UqBlocks } from './UqBlockRenderer'
import { UqFeedback } from './UqFeedback'
import { Breadcrumb, type SearchParams } from './parts'
import { arr, str, type Any } from './lib'

export function withHome(items: unknown): { label: string; url?: string }[] {
  const list = arr(items).filter((c: Any) => c?.label) as Any[]
  if (!list.length) return []
  const first = list[0]
  const isHome = first.url === '/' || /^home$/i.test(str(first.label))
  return isHome ? list : [{ label: 'Home', url: '/' }, ...list]
}

export async function UqPage({
  page: rawPage,
  searchParams = {},
  path,
  feedback = true,
}: {
  page: Any
  searchParams?: SearchParams
  path: string
  feedback?: boolean
}) {
  const theme = await getUqThemeSettings()
  const page = withoutMissingMedia(rawPage)
  const crumbs = withHome(page?.breadcrumbs)
  return (
    <>
      <Breadcrumb items={crumbs} />
      <main id="main-content" tabIndex={-1}>
        <UqBlocks blocks={arr(page?.layout)} searchParams={searchParams} path={path} pageTitle={str(page?.title)} />
      </main>
      {feedback && !page?.hideFeedback && <UqFeedback settings={theme} />}
      <PageRuntime />
    </>
  )
}
