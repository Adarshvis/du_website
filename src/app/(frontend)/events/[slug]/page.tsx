import React from 'react'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getEventBySlug, getOxPageBySlug, getSiteSettingsData } from '@/lib/payload'
import { OxPage } from '@/components/ox/OxPage'
import { OxEventDetail } from '@/components/ox/OxEventDetail'
import { UbEventDetail } from '@/components/ub/UbDetail'
import { UqEventDetail } from '@/components/unique/UqEventDetail'
import CatchAllPage, { generateMetadata as catchAllMetadata } from '../../[...slug]/page'

export const dynamic = 'force-dynamic'

type EventProps = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const cleanSlug = (s: string) => decodeURIComponent(s).replace(/\.html?$/i, '')
/** Template 1 has no event detail route: delegate to the catch-all page exactly as before. */
const asCatchAll = async (props: EventProps) => ({
  params: Promise.resolve({ slug: ['events', (await props.params).slug] }),
  searchParams: props.searchParams,
})

export async function generateMetadata(props: EventProps): Promise<Metadata> {
  const settings = await getSiteSettingsData()
  if (settings?.siteTemplate === 'unique' || settings?.siteTemplate === 'ub') {
    const event = await getEventBySlug(cleanSlug((await props.params).slug))
    if (event) return { title: event.title, description: event.description || undefined }
    return catchAllMetadata(await asCatchAll(props))
  }
  if (settings?.siteTemplate !== 'ox') return catchAllMetadata(await asCatchAll(props))
  const slug = cleanSlug((await props.params).slug)
  const event = await getEventBySlug(slug)
  if (event) return { title: event.title, description: event.description || undefined }
  const oxPage = await getOxPageBySlug(`events/${slug}`)
  return oxPage ? { title: oxPage.title, description: oxPage.metaDescription || undefined } : { title: 'Page not found' }
}

export default async function EventPage(props: EventProps) {
  const settings = await getSiteSettingsData()
  if (settings?.siteTemplate === 'unique') {
    // Template 4: Events doc → event detail; else the catch-all (a page at events/<slug>, any template).
    const event = await getEventBySlug(cleanSlug((await props.params).slug))
    if (event) return <UqEventDetail event={event} searchParams={await props.searchParams} />
    return CatchAllPage(await asCatchAll(props))
  }
  if (settings?.siteTemplate === 'ub') {
    // Template 3: Events doc → event detail; else the catch-all (a page at events/<slug>, any template).
    const event = await getEventBySlug(cleanSlug((await props.params).slug))
    if (event) return <UbEventDetail event={event} />
    return CatchAllPage(await asCatchAll(props))
  }
  if (settings?.siteTemplate !== 'ox') return CatchAllPage(await asCatchAll(props))
  // Template 2: Events doc → proto-ox event-detail design; else an ox-pages doc at events/<slug>; else ox 404.
  const slug = cleanSlug((await props.params).slug)
  const event = await getEventBySlug(slug)
  if (event) return <OxEventDetail event={event} searchParams={await props.searchParams} />
  const oxPage = await getOxPageBySlug(`events/${slug}`)
  if (!oxPage) notFound()
  return <OxPage page={oxPage} searchParams={await props.searchParams} path={`/events/${slug}`} />
}
