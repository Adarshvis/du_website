import { redirect } from 'next/navigation'
import { getSiteSettingsData, resolvePage } from '@/lib/payload'
import { templateOf } from '@/lib/bridge'
import { OxPage } from '@/components/ox/OxPage'
import { UbPage } from '@/components/ub/UbPage'
import { UqPage } from '@/components/unique/UqPage'
import { DuPage } from '@/components/du/DuPage'
import { withDuNoticeFeeds } from '@/lib/du-notices-data'
import { BlockRenderer } from '@/components/BlockRenderer'

export const dynamic = 'force-dynamic'

export default async function EventsIndexPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const template = templateOf(await getSiteSettingsData())
  const pageDoc = (await resolvePage('events', template)) || (await resolvePage('event-du', template))
  if (!pageDoc) redirect('/news')

  const sp = await searchParams
  const slugPath = `/${pageDoc.slug || 'events'}`

  if (template === 'unique') return <UqPage page={pageDoc} searchParams={sp} path={slugPath} />
  if (template === 'ub') return <UbPage page={pageDoc} path={slugPath} searchParams={sp} />
  if (template === 'ox') return <OxPage page={pageDoc} searchParams={sp} path={slugPath} />
  if (template === 'du') return <DuPage page={await withDuNoticeFeeds(pageDoc)} path={slugPath} />

  return <BlockRenderer blocks={pageDoc.layout || []} breadcrumbs={pageDoc.breadcrumbs || []} wrap pageSlug={pageDoc.slug || 'events'} />
}
