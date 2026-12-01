import React from 'react'
import type { Metadata } from 'next'
import NextNotFound from 'next/dist/client/components/builtin/not-found'
import { OxNotFound } from '@/components/ox/OxNotFound'
import { UbNotFound } from '@/components/ub/UbDetail'
import { UqNotFound } from '@/components/unique/UqNotFound'
import { DuNotFound } from '@/components/du/DuBuiltIn'
import { getOxPageBySlug, getSiteSettingsData } from '@/lib/payload'

/**
 * 404 for the frontend. Template 2 renders the proto-ox 404 (ox-pages "not-found" doc, else the
 * built-in default); Template 1 keeps Next.js' built-in not-found UI exactly as before.
 */
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettingsData()
  if (settings?.siteTemplate === 'ub' || settings?.siteTemplate === 'unique' || settings?.siteTemplate === 'du') return { title: 'Page not found' }
  if (settings?.siteTemplate !== 'ox') return {}
  const doc = await getOxPageBySlug('not-found')
  return { title: doc?.title || 'Page not found' }
}

export default async function NotFound() {
  const settings = await getSiteSettingsData()
  if (settings?.siteTemplate === 'du') return <DuNotFound />
  if (settings?.siteTemplate === 'unique') return <UqNotFound />
  if (settings?.siteTemplate === 'ub') return <UbNotFound />
  if (settings?.siteTemplate === 'ox') return <OxNotFound />
  return <NextNotFound />
}
