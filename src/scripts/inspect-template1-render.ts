import { getPayload } from 'payload'
import config from '../payload.config'
import { getChrome, getSiteSettingsData, resolvePage } from '../lib/payload'

async function run() {
  const payload = await getPayload({ config })
  const settings = await getSiteSettingsData()
  const chrome = await getChrome('usf')
  const page = await resolvePage('home', 'usf')

  console.log('=== SETTINGS ===')
  console.log('siteTemplate:', settings?.siteTemplate)
  console.log('theme:', settings?.theme)

  console.log('\n=== CHROME HEADER ===')
  console.log('universityName:', chrome.header?.universityName)
  console.log('backgroundColor:', chrome.header?.backgroundColor)
  console.log('navBackgroundColor:', chrome.header?.navBackgroundColor)
  console.log('customLogo:', chrome.header?.customLogo)
  console.log('mainNavItems count:', chrome.header?.mainNavItems?.length)
  console.log('mainNavItems sample (urls):', chrome.header?.mainNavItems?.map((m: any) => ({
    label: m.label,
    url: m.url,
    subCount: m.subItems?.length,
    subSample: m.subItems?.slice(0, 2).map((s: any) => ({ label: s.label, url: s.url }))
  })))

  console.log('\n=== PAGE (home) ===')
  console.log('title:', page?.title)
  console.log('bridgedFrom:', (page as any)?.bridgedFrom)
  console.log('layout blocks count:', page?.layout?.length)
  console.log('layout blockTypes:', page?.layout?.map((b: any) => b.blockType))

  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
