import React from 'react'
import NextNotFound from 'next/dist/client/components/builtin/not-found'
import { OxNotFound } from '@/components/ox/OxNotFound'
import { getSiteSettingsData } from '@/lib/payload'

/**
 * 404 for the frontend. Template 2 renders the proto-ox 404 (ox-pages "not-found" doc, else the
 * built-in default); Template 1 keeps Next.js' built-in not-found UI exactly as before.
 */
export default async function NotFound() {
  const settings = await getSiteSettingsData()
  if (settings?.siteTemplate === 'ox') return <OxNotFound />
  return <NextNotFound />
}
