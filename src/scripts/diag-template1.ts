import { getPayload } from 'payload'
import config from '../payload.config'

async function run() {
  const payload = await getPayload({ config })

  const siteSettings: any = await payload.findGlobal({ slug: 'site-settings' })
  console.log('=== SITE SETTINGS ===')
  console.log('siteTemplate:', siteSettings?.siteTemplate)
  console.log('theme settings:', JSON.stringify(siteSettings?.theme, null, 2))

  const header: any = await payload.findGlobal({ slug: 'header' })
  console.log('\n=== TEMPLATE 1 HEADER GLOBAL ===')
  console.log('theme:', JSON.stringify(header?.theme, null, 2))
  console.log('backgroundColor:', header?.backgroundColor)
  console.log('navBackgroundColor:', header?.navBackgroundColor)
  console.log('pageHeaderStyle:', header?.pageHeaderStyle)
  console.log('nav items count:', header?.navItems?.length)
  console.log('nav items sample:', JSON.stringify(header?.navItems?.slice(0, 5), null, 2))
  console.log('utilityLinks:', JSON.stringify(header?.utilityLinks, null, 2))

  const footer: any = await payload.findGlobal({ slug: 'footer' })
  console.log('\n=== TEMPLATE 1 FOOTER GLOBAL ===')
  console.log('theme:', JSON.stringify(footer?.theme, null, 2))

  const homePage = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'home' } },
    limit: 1,
  })
  console.log('\n=== TEMPLATE 1 HOME PAGE DOC ===')
  if (homePage.docs.length > 0) {
    const doc = homePage.docs[0]
    console.log('Title:', doc.title)
    console.log('Layout blockTypes:', doc.layout?.map((b: any) => b.blockType))
    console.log('First block:', JSON.stringify(doc.layout?.[0], null, 2))
  } else {
    console.log('No home page found in pages collection!')
  }

  const allPages = await payload.find({
    collection: 'pages',
    limit: 100,
    select: { slug: true, title: true },
  })
  console.log('\n=== ALL TEMPLATE 1 PAGES (first 50) ===')
  console.log(allPages.docs.map((p) => `${p.slug} (${p.title})`))

  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
