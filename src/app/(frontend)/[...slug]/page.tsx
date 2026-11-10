import React from 'react'
import { notFound, redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { BlockRenderer } from '@/components/BlockRenderer'
import { OxPage } from '@/components/ox/OxPage'
import {
  getPageBySlug,
  getOxPageBySlug,
  getSiteSettingsData,
  mediaOf,
} from '@/lib/payload'

type PageProps = {
  params: Promise<{
    slug: string[]
  }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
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
  const settings = await getSiteSettingsData()

  if (settings?.siteTemplate === 'ox') {
    // Template 2 never falls back to Template 1 pages.
    const oxPage = await getOxPageBySlug(clean)
    if (!oxPage) return { title: 'Page not found' }
    return {
      title: oxPage.title,
      description: oxPage.metaDescription || undefined,
    }
  }

  const pageDoc = await getPageBySlug(clean)
  if (!pageDoc) return {}
  const og = mediaOf((pageDoc as any).ogImage)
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

  const settings = await getSiteSettingsData()
  const isOxford = settings?.siteTemplate === 'ox'

  if (isOxford) {
    // Template 2 renders ONLY ox-pages data; a missing page is the ox 404 (not-found.tsx).
    const oxPage = await getOxPageBySlug(clean)
    if (!oxPage) notFound()
    return <OxPage page={oxPage} searchParams={await searchParams} path={`/${clean}`} feedback={clean !== 'not-found'} />
  }

  const pageDoc = await getPageBySlug(clean)
  if (!pageDoc) notFound()

  return (
    <BlockRenderer
      blocks={pageDoc.layout || []}
      breadcrumbs={pageDoc.breadcrumbs || []}
      wrap
      pageSlug={clean}
    />
  )
}
