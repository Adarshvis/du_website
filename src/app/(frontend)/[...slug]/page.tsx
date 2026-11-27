import React from 'react'
import { notFound, redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { BlockRenderer } from '@/components/BlockRenderer'
import { OxPage } from '@/components/ox/OxPage'
import { UbPage } from '@/components/ub/UbPage'
import { UqPage } from '@/components/unique/UqPage'
import { DuPage } from '@/components/du/DuPage'
import {
  getLatestNews,
  getSiteSettingsData,
  getUpcomingEvents,
  mediaOf,
  resolvePage,
} from '@/lib/payload'
import { needsFeeds, templateOf } from '@/lib/bridge'

type PageProps = {
  params: Promise<{
    slug: string[]
  }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const UQ_SEARCH_PAGE = {
  title: 'Search',
  layout: [
    { id: 'h', blockType: 'uqPageHero', variant: 'compact', title: 'Search' },
    { id: 'r', blockType: 'uqSearchResults', param: 'q' },
  ],
}

function cleanSlug(segments: string[]) {
  let parts = segments.map((s) => decodeURIComponent(s))
  const last = parts.length - 1
  parts[last] = parts[last].replace(/\.html?$/i, '')
  if (parts[last] === 'index') parts = parts.slice(0, last)
  if (parts[0] === 'news' && parts.length === 3) parts = ['news', parts[2]]
  return parts.join('/')
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const clean = cleanSlug(slug)
  const template = templateOf(await getSiteSettingsData())

  // The active template's own page, or the other template's page with this slug (content bridge).
  const pageDoc = await resolvePage(clean, template)
  if (!pageDoc) return template === 'usf' ? {} : { title: template === 'unique' && clean === 'search' ? 'Search' : 'Page not found' }
  if (template !== 'usf') {
    return {
      title: pageDoc.title,
      description: pageDoc.metaDescription || undefined,
    }
  }
  const og = mediaOf(pageDoc.ogImage)
  return {
    title: pageDoc.title,
    description: pageDoc.metaDescription || undefined,
    openGraph: og?.url ? { images: [og.url] } : undefined,
  }
}

export default async function DynamicPage({ params, searchParams }: PageProps) {
  const { slug } = await params
  const clean = cleanSlug(slug)

  if (clean !== slug.join('/')) redirect(clean ? `/${clean}` : '/')

  const template = templateOf(await getSiteSettingsData())
  // Template 3 has a built-in search page when no template defines one.
  const resolved = await resolvePage(clean, template)
  // Template 4 has a built-in search page unless it owns one (a translated page has no results block).
  const pageDoc =
    (template === 'unique' && clean === 'search' && (!resolved || resolved.bridgedFrom) ? UQ_SEARCH_PAGE : resolved) ||
    (template === 'ub' && clean === 'search'
      ? { title: 'Search', layout: [{ id: 'h', blockType: 'ubPageHeader' }, { id: 'r', blockType: 'ubSearchResults' }] }
      : null)
  if (!pageDoc) notFound()

  if (template === 'unique') {
    return <UqPage page={pageDoc} searchParams={await searchParams} path={`/${clean}`} feedback={clean !== 'not-found'} />
  }
  if (template === 'ub') {
    return <UbPage page={pageDoc} path={`/${clean}`} searchParams={await searchParams} />
  }
  if (template === 'ox') {
    return <OxPage page={pageDoc} searchParams={await searchParams} path={`/${clean}`} feedback={clean !== 'not-found'} />
  }
  if (template === 'du') {
    return <DuPage page={pageDoc} path={`/${clean}`} />
  }

  // Pages translated from Template 2 may carry live news / events sections.
  const feeds = pageDoc.bridgedFrom && needsFeeds(pageDoc.layout)
  const [latestNews, upcomingEvents] = feeds ? await Promise.all([getLatestNews(4), getUpcomingEvents(3)]) : [[], []]

  return (
    <BlockRenderer
      blocks={pageDoc.layout || []}
      breadcrumbs={pageDoc.breadcrumbs || []}
      latestNews={latestNews}
      upcomingEvents={upcomingEvents}
      wrap
      pageSlug={clean}
    />
  )
}
