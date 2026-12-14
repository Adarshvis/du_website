import React from 'react'
import type { Metadata } from 'next'
import { BlockRenderer } from '@/components/BlockRenderer'
import { OxPage } from '@/components/ox/OxPage'
import { UbPage } from '@/components/ub/UbPage'
import { UqPage } from '@/components/unique/UqPage'
import { DuPage } from '@/components/du/DuPage'
import { withDuNoticeFeeds } from '@/lib/du-notices-data'
import { notFound } from 'next/navigation'
import {
  getSiteSettingsData,
  getLatestNews,
  getUpcomingEvents,
  resolvePage,
} from '@/lib/payload'
import { templateOf } from '@/lib/bridge'

export const dynamic = 'force-dynamic'

type HomeProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata(): Promise<Metadata> {
  const template = templateOf(await getSiteSettingsData())
  // The active template's own home page, or the other template's home translated (content bridge).
  const pageDoc = await resolvePage('home', template)
  if (template === 'ox' || template === 'ub' || template === 'unique' || template === 'du') {
    // Home keeps the bare site name (layout template default); interior pages get "Title – Site".
    return pageDoc ? { description: pageDoc.metaDescription || undefined } : { title: 'Page not found' }
  }
  return pageDoc?.metaDescription ? { description: pageDoc.metaDescription } : {}
}

export default async function HomePage({ searchParams }: HomeProps) {
  const template = templateOf(await getSiteSettingsData())

  if (template === 'unique') {
    const uqPage = await resolvePage('home', 'unique')
    if (!uqPage) notFound()
    return <UqPage page={{ ...uqPage, breadcrumbs: [] }} searchParams={await searchParams} path="/" feedback={false} />
  }

  if (template === 'ub') {
    const ubPage = await resolvePage('home', 'ub')
    if (!ubPage) notFound()
    return <UbPage page={ubPage} path="/" searchParams={await searchParams} />
  }

  if (template === 'du') {
    const duPage = await resolvePage('home', 'du')
    if (!duPage) notFound()
    return <DuPage page={{ ...(await withDuNoticeFeeds(duPage)), breadcrumbs: [] }} path="/" />
  }

  if (template === 'ox') {
    const oxPage = await resolvePage('home', 'ox')
    if (!oxPage) notFound()
    return <OxPage page={{ ...oxPage, breadcrumbs: [] }} searchParams={await searchParams} path="/" feedback={false} />
  }

  const [pageDoc, latestNews, upcomingEvents] = await Promise.all([
    resolvePage('home', 'usf'),
    getLatestNews(4),
    getUpcomingEvents(3),
  ])

  return (
    <div id="content" className="page" role="main">
      {pageDoc?.layout?.length ? (
        <BlockRenderer
          blocks={pageDoc.layout}
          latestNews={latestNews}
          upcomingEvents={upcomingEvents}
        />
      ) : null}
    </div>
  )
}
