/**
 * Seeds Template 5 Student Grievance Redressal portal:
 *  1. Populates global `du-grievance-settings` (fields, member types, levels, colleges, organization units,
 *     category groups, categories, OTP, attachments, notifications, help links)
 *  2. Upserts `du-pages/students-grievance-redressal` with the interactive `duGrievance` block
 *  3. Points all "Student Grievance Redressal" links in `du-header`, `du-footer`, and `du-pages/contact-us`
 *     to `/students-grievance-redressal`.
 *
 * Usage: pnpm seed:grievance [-- --force]
 */
process.env.PAYLOAD_PUSH = 'false'

import { getPayload } from 'payload'
import { DEFAULT_DU_GRIEVANCE_SETTINGS } from '../lib/du-grievance-defaults'

const force = process.argv.includes('--force')

const isGrievanceTargetLink = (label?: unknown, url?: unknown) => {
  const lbl = String(label || '').toLowerCase()
  const u = String(url || '').toLowerCase()
  return (
    u.includes('app.uod.ac.in/sgr') ||
    (lbl.includes('student grievance redressal') && !lbl.includes('committee') && !lbl.includes('guidelines'))
  )
}

const stripIds = (obj: any): any => {
  if (Array.isArray(obj)) return obj.map(stripIds)
  if (obj && typeof obj === 'object') {
    const out: Record<string, any> = {}
    for (const [k, v] of Object.entries(obj)) {
      if (k === 'id' && typeof v === 'string') continue
      out[k] = stripIds(v)
    }
    return out
  }
  return obj
}

const run = async () => {
  const { default: config } = await import('../payload.config')
  const payload = await getPayload({ config })

  // 1. DuGrievanceSettings global
  const existingGlobal = (await payload
    .findGlobal({ slug: 'du-grievance-settings' as any, depth: 0 })
    .catch(() => null)) as Record<string, any> | null

  if (!existingGlobal?.seeded || force) {
    await payload.updateGlobal({
      slug: 'du-grievance-settings' as any,
      data: DEFAULT_DU_GRIEVANCE_SETTINGS as any,
    })
    console.log('[seed:grievance] Seeded global du-grievance-settings')
  } else {
    console.log('[seed:grievance] Global du-grievance-settings already seeded (pass --force to overwrite)')
  }

  // 2. Dedicated Template 5 page: /students-grievance-redressal
  const existingPage = (
    await payload.find({
      collection: 'du-pages',
      where: { slug: { equals: 'students-grievance-redressal' } },
      limit: 1,
      depth: 0,
    })
  ).docs?.[0] as Record<string, any> | undefined

  const existingRelated = Array.isArray(existingPage?.layout)
    ? existingPage.layout.filter(
        (b: any) =>
          b?.blockType === 'duRich' &&
          String(b?.head?.title || '').toLowerCase().includes('in this section'),
      )
    : []

  const pagePayload = {
    title: 'Student Grievance Redressal',
    slug: 'students-grievance-redressal',
    metaDescription:
      'Submit and track University of Delhi grievances online — Student Grievance Redressal Portal.',
    breadcrumbs: [
      { label: 'Home', url: '/' },
      { label: 'Important Links', url: '/important-links' },
      { label: 'Student Grievance Redressal' },
    ],
    layout: [
      { blockType: 'duGrievance', showHelpLinks: true },
      ...stripIds(existingRelated),
    ],
  }

  if (!existingPage) {
    await payload.create({ collection: 'du-pages', data: pagePayload as any })
    console.log('[seed:grievance] Created /students-grievance-redressal')
  } else {
    const alreadyHasBlock = Array.isArray(existingPage.layout)
      ? existingPage.layout.some((b: any) => b?.blockType === 'duGrievance')
      : false
    if (!alreadyHasBlock || force) {
      await payload.update({
        collection: 'du-pages',
        id: existingPage.id,
        data: pagePayload as any,
      })
      console.log('[seed:grievance] Updated /students-grievance-redressal with duGrievance block')
    } else {
      console.log('[seed:grievance] /students-grievance-redressal already uses duGrievance block')
    }
  }

  // 3. Ensure du-header points Student Grievance Redressal links to /students-grievance-redressal
  const header = (await payload.findGlobal({ slug: 'du-header' as any, depth: 0 })) as Record<string, any>
  let headerChanged = false
  if (Array.isArray(header?.utility?.recognitions)) {
    for (const r of header.utility.recognitions) {
      if (isGrievanceTargetLink(r?.label, r?.url) && r.url !== '/students-grievance-redressal') {
        r.url = '/students-grievance-redressal'
        r.newTab = false
        headerChanged = true
      }
    }
  }
  for (const navItem of header?.nav || []) {
    for (const grp of navItem?.groups || []) {
      for (const lnk of grp?.links || []) {
        if (isGrievanceTargetLink(lnk?.label, lnk?.url) && lnk.url !== '/students-grievance-redressal') {
          lnk.url = '/students-grievance-redressal'
          lnk.newTab = false
          headerChanged = true
        }
      }
    }
    for (const lnk of navItem?.links || []) {
      if (isGrievanceTargetLink(lnk?.label, lnk?.url) && lnk.url !== '/students-grievance-redressal') {
        lnk.url = '/students-grievance-redressal'
        lnk.newTab = false
        headerChanged = true
      }
    }
  }
  if (headerChanged) {
    await payload.updateGlobal({ slug: 'du-header' as any, data: stripIds(header) })
    console.log('[seed:grievance] Updated du-header Student Grievance Redressal links')
  }

  // 4. Update du-footer Student Grievance Redressal link (/students-grievance-redressal)
  const footer = (await payload.findGlobal({ slug: 'du-footer' as any, depth: 0 })) as Record<string, any>
  let footerChanged = false
  for (const col of footer?.columns || []) {
    for (const lnk of col?.links || []) {
      if (isGrievanceTargetLink(lnk?.label, lnk?.url) && lnk.url !== '/students-grievance-redressal') {
        lnk.url = '/students-grievance-redressal'
        lnk.newTab = false
        footerChanged = true
      }
    }
  }
  if (footerChanged) {
    await payload.updateGlobal({ slug: 'du-footer' as any, data: stripIds(footer) })
    console.log('[seed:grievance] Updated du-footer Student Grievance Redressal link -> /students-grievance-redressal')
  }

  // 5. Update contact-us Student Grievance Redressal link (/students-grievance-redressal)
  const contactDoc = (
    await payload.find({
      collection: 'du-pages',
      where: { slug: { equals: 'contact-us' } },
      limit: 1,
      depth: 0,
    })
  ).docs?.[0] as Record<string, any> | undefined
  if (contactDoc && Array.isArray(contactDoc.layout)) {
    let contactChanged = false
    for (const blk of contactDoc.layout) {
      if (blk?.blockType === 'duContact' && Array.isArray(blk.links)) {
        for (const lnk of blk.links) {
          if (isGrievanceTargetLink(lnk?.label, lnk?.url) && lnk.url !== '/students-grievance-redressal') {
            lnk.url = '/students-grievance-redressal'
            lnk.note = 'Raise or track a grievance online'
            contactChanged = true
          }
        }
      }
    }
    if (contactChanged) {
      await payload.update({
        collection: 'du-pages',
        id: contactDoc.id,
        data: { layout: stripIds(contactDoc.layout) } as any,
      })
      console.log('[seed:grievance] Updated /contact-us Student Grievance Redressal link -> /students-grievance-redressal')
    }
  }

  console.log('[seed:grievance] Complete!')
  process.exit(0)
}

run().catch((err) => {
  console.error('[seed:grievance] Fatal:', err)
  process.exit(1)
})
