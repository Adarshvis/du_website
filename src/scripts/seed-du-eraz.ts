/**
 * Template 5 (du): seeds/updates `/e-resources-a-z` in `du-pages` with all 89 electronic resources
 * across 11 categories from https://crl.du.ac.in/sub.database/SUBS.E-RESOURCE.htm, structured to
 * match `/central-office-depttscentreshostels` (`duHeading` + `duTable` + `duRich` tint band).
 *
 * Usage:
 *   npx tsx --env-file=.env src/scripts/seed-du-eraz.ts          # uses verified bundled JSON
 *   npx tsx --env-file=.env src/scripts/seed-du-eraz.ts --live   # fetches live CRL HTML and updates JSON
 */
process.env.PAYLOAD_PUSH = 'false'

import dns from 'node:dns'
import fs from 'node:fs'
import path from 'node:path'
import * as cheerio from 'cheerio'
import { getPayload } from 'payload'
import { linkNode, list, rich } from '../lib/bridge/rich'

const CRL_URL = 'https://crl.du.ac.in/sub.database/SUBS.E-RESOURCE.htm'
const SNAPSHOT_PATH = path.resolve(process.cwd(), 'src/scripts/data/crl-eresources.json')

export interface CrlResourceItem {
  title: string
  category: string
  links: Array<{ text: string; url: string }>
  moreInfoUrl: string
  isNew: boolean
  isEss: boolean
}

export interface CrlSnapshot {
  sourceUrl: string
  intro: string
  count: number
  items: CrlResourceItem[]
}

const clean = (s: unknown) => String(s ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()

const resolveHref = (href?: string) => {
  const raw = clean(href)
  if (!raw) return ''
  try {
    return new URL(raw, CRL_URL).href
  } catch {
    return raw
  }
}

export function parseCrlHtml(html: string): CrlSnapshot {
  const $ = cheerio.load(html)
  const table = $('table').first()
  const intro = clean(table.find('tr').eq(6).text())
  let currentCategory = ''
  let pendingCategory = ''
  const items: CrlResourceItem[] = []

  table.find('tr').each((_, tr) => {
    const tds = $(tr).find('th,td')
    if (tds.length < 4) return
    const c1El = $(tds[1])
    const c2El = $(tds[2])
    const c3El = $(tds[3])

    const c1Raw = clean(c1El.text())
    const c2Txt = clean(c2El.text())
    const c2Links = c2El
      .find('a[href]')
      .toArray()
      .map((a) => ({ text: clean($(a).text()), url: resolveHref($(a).attr('href')) }))
      .filter((l) => l.url)
    const moreInfoUrl = resolveHref(c3El.find('a[href]').first().attr('href'))

    if (!c1Raw && c2Txt && !c2Links.length) {
      if (c2Txt === 'E-Journal') {
        pendingCategory = c2Txt
      } else if (pendingCategory && c2Txt === 'Individual Titles') {
        currentCategory = `${pendingCategory} – ${c2Txt}`
        pendingCategory = ''
      } else {
        currentCategory = c2Txt
        pendingCategory = ''
      }
      return
    }

    if (c1Raw && (c2Txt || c2Links.length || moreInfoUrl)) {
      pendingCategory = ''
      const isEss = /e-?shodh\s*sindhu/i.test(c1Raw)
      const isNew = c1El.find('img[src*="image011"]').length > 0
      const title = clean(c1Raw.replace(/\s*e-?shodh\s*sindhu\s*$/i, ''))
      items.push({
        title,
        category: currentCategory,
        links: c2Links,
        moreInfoUrl,
        isNew,
        isEss,
      })
    }
  })

  return { sourceUrl: CRL_URL, intro, count: items.length, items }
}

function buildRows(items: CrlResourceItem[]) {
  return items.map((item) => {
    const badges: Array<{ label: string; tone: 'new' | 'consortium' }> = []
    if (item.isNew) badges.push({ label: 'New', tone: 'new' })
    if (item.isEss) badges.push({ label: 'e-Shodh Sindhu', tone: 'consortium' })

    const primaryUrl = item.links[0]?.url || item.moreInfoUrl || ''
    const titleCell = {
      text: item.title,
      ...(primaryUrl ? { url: primaryUrl } : {}),
      ...(badges.length ? { badges } : {}),
    }

    const urlCell =
      item.links.length > 1
        ? { links: item.links }
        : item.links[0]
          ? { text: item.links[0].text || item.links[0].url, url: item.links[0].url }
          : '—'

    const moreInfoCell = item.moreInfoUrl ? { text: 'More Information', url: item.moreInfoUrl } : '—'

    const collection = item.isNew
      ? 'New Addition'
      : item.isEss
        ? 'e-Shodh Sindhu'
        : item.category === 'E-Journal – Individual Titles'
          ? 'Print + Online'
          : 'DU Subscribed'

    return [titleCell, item.category, urlCell, moreInfoCell, collection]
  })
}

async function loadSnapshot(): Promise<CrlSnapshot> {
  if (process.argv.includes('--live')) {
    dns.setDefaultResultOrder('ipv4first')
    const res = await fetch(CRL_URL)
    if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${CRL_URL}`)
    const snap = parseCrlHtml(await res.text())
    if (snap.items.length < 50) throw new Error(`Unexpected item count (${snap.items.length}) from live CRL page`)
    fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify(snap, null, 2))
    return snap
  }
  return JSON.parse(fs.readFileSync(SNAPSHOT_PATH, 'utf8')) as CrlSnapshot
}

async function main() {
  const snapshot = await loadSnapshot()
  const rows = buildRows(snapshot.items)

  const rawIntro = (
    snapshot.intro ||
    'A large number of Electronic Resources are available for access through Delhi University Library System. It includes the Reference Sources, Bibliographic Sources, Statistical Sources, and Full Text Sources. A brief description of these under given resources including the Subject Coverage, Search Features, Database Services, Document Category, etc. are available through more information for the help of users. The given URL Address directly takes to the concerned database.'
  ).replace(/\s+\./g, '.')

  const metaDescription =
    'Electronic Resources available through the Delhi University Library System, including Reference, Bibliographic, Statistical, Digital Archives, e-Books, and Full Text Sources.'

  const docData = {
    title: 'e-Resources (A-Z)',
    slug: 'e-resources-a-z',
    metaDescription,
    breadcrumbs: [
      { label: 'Home', url: '/' },
      { label: 'Libraries', url: '/libraries' },
      { label: 'e-Resources (A-Z)' },
    ],
    layout: [
      {
        blockType: 'duHeading',
        text: 'e-Resources (A-Z)',
        level: 'h2',
      },
      {
        blockType: 'duTable',
        columns: [
          { label: 'E-Resource', filter: false },
          { label: 'Category', filter: true, urlParam: 'category' },
          { label: 'URL Address', filter: false },
          { label: 'More Information', filter: false },
          { label: 'Collection', filter: true, urlParam: 'collection' },
        ],
        rows,
        searchable: true,
        exportable: true,
        pageSize: 25,
        pageStep: 50,
        noun: 'e-resources',
        searchPlaceholder: 'Search by database name, category, URL, or e-Shodh Sindhu…',
        exportLabel: 'Export CSV',
        emptyMessage: 'No e-resources match your current search or filters.',
        introNote: rawIntro,
        quickLinks: [
          {
            label: 'Syllabus e-Books List (PDF)',
            url: 'https://www.du.ac.in/uploads/01022021_Syllabus-eBooks-List.pdf',
            newTab: true,
          },
          {
            label: 'CRL e-Resources Page (DULS)',
            url: CRL_URL,
            newTab: true,
          },
        ],
        head: {
          title: null,
          highlight: null,
          subtitle: null,
          linkStyle: 'outline',
          link: {
            label: null,
            url: null,
            newTab: false,
          },
        },
        sec: { band: 'white' },
      },
      {
        blockType: 'duRich',
        head: { title: 'More in Libraries' },
        body: rich([
          list([
            [linkNode({ label: 'Libraries Overview', url: '/libraries' })],
            [linkNode({ label: 'DU Library System', url: 'https://duls.du.ac.in/duls/dulslibraries', newTab: true })],
            [linkNode({ label: 'DU eLibrary', url: 'https://duelibrary.in/#/home', newTab: true })],
            [linkNode({ label: 'Search for Articles', url: 'https://jgateplus.com/', newTab: true })],
            [linkNode({ label: 'Subject-wise e-Resources', url: 'https://crl.du.ac.in/subjectportal/', newTab: true })],
            [linkNode({ label: 'Information Literacy', url: 'https://crl.du.ac.in/ot/tutorial.html', newTab: true })],
            [linkNode({ label: 'E-Books', url: 'https://eb.du.ac.in/', newTab: true })],
            [linkNode({ label: 'Research Information Management System', url: 'https://du.irins.org/', newTab: true })],
            [linkNode({ label: 'CRL Source Page (DULS)', url: CRL_URL, newTab: true })],
          ]),
        ]),
        sec: { band: 'tint' },
      },
    ],
  }

  const { default: config } = await import('../payload.config')
  const payload = await getPayload({ config })
  const found = await payload.find({
    collection: 'du-pages',
    where: { slug: { equals: 'e-resources-a-z' } },
    limit: 1,
    depth: 0,
  })
  if (found.docs[0]) {
    await payload.update({ collection: 'du-pages', id: found.docs[0].id as any, data: docData as any })
    console.log(`Updated du-pages/e-resources-a-z (id=${found.docs[0].id}) with ${rows.length} e-resources.`)
  } else {
    const created = await payload.create({ collection: 'du-pages', data: docData as any })
    console.log(`Created du-pages/e-resources-a-z (id=${created.id}) with ${rows.length} e-resources.`)
  }
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
