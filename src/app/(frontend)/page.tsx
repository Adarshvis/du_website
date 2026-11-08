import React from 'react'
import type { Metadata } from 'next'
import { BlockRenderer } from '@/components/BlockRenderer'
import { OxPage } from '@/components/ox/OxPage'
import { notFound } from 'next/navigation'
import {
  getPageBySlug,
  getOxPageBySlug,
  getSiteSettingsData,
  getLatestNews,
  getUpcomingEvents,
} from '@/lib/payload'

export const dynamic = 'force-dynamic'

type HomeProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettingsData()
  if (settings?.siteTemplate === 'ox') {
    const oxPage = await getOxPageBySlug('home')
    // Home keeps the bare site name (layout template default); interior pages get "Title – Site".
    return oxPage ? { description: oxPage.metaDescription || undefined } : { title: 'Page not found' }
  }
  const pageDoc = await getPageBySlug('home')
  return pageDoc?.metaDescription ? { description: pageDoc.metaDescription } : {}
}

export default async function HomePage({ searchParams }: HomeProps) {
  const settings = await getSiteSettingsData()
  const isOxford = settings?.siteTemplate === 'ox'

  if (isOxford) {
    // Template 2: only ox data. No ox "home" doc yet → the ox 404 / empty state (never Template 1 content).
    const oxPage = await getOxPageBySlug('home')
    if (!oxPage) notFound()
    return <OxPage page={{ ...oxPage, breadcrumbs: [] }} searchParams={await searchParams} path="/" feedback={false} />
  }

  const [pageDoc, latestNews, upcomingEvents] = await Promise.all([
    getPageBySlug('home'),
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
