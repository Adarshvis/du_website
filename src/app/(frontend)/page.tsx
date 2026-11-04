import React from 'react'
import type { Metadata } from 'next'
import { BlockRenderer } from '@/components/BlockRenderer'
import { getPageBySlug, getLatestNews, getUpcomingEvents } from '@/lib/payload'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const pageDoc = await getPageBySlug('home')
  return pageDoc?.metaDescription ? { description: pageDoc.metaDescription } : {}
}

export default async function HomePage() {
  const [pageDoc, latestNews, upcomingEvents] = await Promise.all([
    getPageBySlug('home'),
    getLatestNews(4),
    getUpcomingEvents(3),
  ])

  return (
    <div id="content" className="page" role="main">
      {pageDoc?.layout?.length ? (
        <BlockRenderer blocks={pageDoc.layout} latestNews={latestNews} upcomingEvents={upcomingEvents} />
      ) : null}
    </div>
  )
}
