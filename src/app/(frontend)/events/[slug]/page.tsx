import React from 'react'
import type { Metadata } from 'next'
import { getEventBySlug, getSiteSettingsData } from '@/lib/payload'
import { OxEventDetail } from '@/components/ox/OxEventDetail'
import { UbEventDetail } from '@/components/ub/UbDetail'
import { UqEventDetail } from '@/components/unique/UqEventDetail'
import { DuEventDetail } from '@/components/du/DuBuiltIn'
import CatchAllPage, { generateMetadata as catchAllMetadata } from '../../[...slug]/page'

export const dynamic = 'force-dynamic'

type EventProps = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const cleanSlug = (s: string) => decodeURIComponent(s).replace(/\.html?$/i, '')
/**
 * No Events doc (or Template 1, which has no event detail design): a page at events/<slug> in any
 * template (own page first, else translated through the content bridge) via the catch-all route,
 * which renders the active template's 404 when there is none.
 */
const asCatchAll = async (props: EventProps) => ({
  params: Promise.resolve({ slug: ['events', (await props.params).slug] }),
  searchParams: props.searchParams,
})

const hasEventDetail = (template: unknown) => template === 'unique' || template === 'ub' || template === 'ox' || template === 'du'

export async function generateMetadata(props: EventProps): Promise<Metadata> {
  const settings = await getSiteSettingsData()
  if (hasEventDetail(settings?.siteTemplate)) {
    const event = await getEventBySlug(cleanSlug((await props.params).slug))
    if (event) return { title: event.title, description: event.description || undefined }
  }
  return catchAllMetadata(await asCatchAll(props))
}

export default async function EventPage(props: EventProps) {
  const settings = await getSiteSettingsData()
  const template = settings?.siteTemplate
  if (!hasEventDetail(template)) return CatchAllPage(await asCatchAll(props))
  // Templates 2–5: Events doc → the template's event-detail design; else the catch-all.
  const event = await getEventBySlug(cleanSlug((await props.params).slug))
  if (!event) return CatchAllPage(await asCatchAll(props))
  if (template === 'du') return <DuEventDetail event={event} />
  if (template === 'unique') return <UqEventDetail event={event} searchParams={await props.searchParams} />
  if (template === 'ub') return <UbEventDetail event={event} />
  return <OxEventDetail event={event} searchParams={await props.searchParams} />
}
