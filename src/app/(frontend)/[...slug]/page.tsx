import React from 'react'
import { notFound, redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { BlockRenderer } from '@/components/BlockRenderer'
import { getPageBySlug, mediaOf } from '@/lib/payload'

type PageProps = {
  params: Promise<{
    slug: string[]
  }>
}

// Legacy links end in .html or /index.html; /news/<year>/<article>.html maps to /news/<article>.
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
  const pageDoc = await getPageBySlug(cleanSlug(slug))
  if (!pageDoc) return {}
  const og = mediaOf((pageDoc as any).ogImage)
  return {
    title: pageDoc.title,
    description: pageDoc.metaDescription || undefined,
    openGraph: og?.url ? { images: [og.url] } : undefined,
  }
}

export default async function DynamicPage({ params }: PageProps) {
  const { slug } = await params
  const clean = cleanSlug(slug)

  if (clean !== slug.join('/')) redirect(clean ? `/${clean}` : '/')

  const pageDoc = await getPageBySlug(clean)
  if (!pageDoc) notFound()

  return <BlockRenderer blocks={pageDoc.layout || []} breadcrumbs={pageDoc.breadcrumbs || []} wrap pageSlug={clean} />
}
