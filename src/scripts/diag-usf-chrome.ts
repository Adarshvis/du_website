import { getPayload } from 'payload'
import config from '../payload.config'
import { getChrome, getSiteSettingsData } from '../lib/payload'

async function run() {
  const chrome = await getChrome('usf')
  const settings = await getSiteSettingsData()
  console.log('=== RESOLVED CHROME FOR USF ===')
  console.log('header.universityName:', chrome.header?.universityName)
  console.log('header.logo:', chrome.header?.logo?.url || chrome.header?.logo)
  console.log('header.backgroundColor:', chrome.header?.backgroundColor)
  console.log('header.navBackgroundColor:', chrome.header?.navBackgroundColor)
  console.log('header.pageHeaderStyle:', chrome.header?.pageHeaderStyle)
  console.log('header.mainNavItems:', JSON.stringify(chrome.header?.mainNavItems, null, 2))
  console.log('header.quickLinks:', JSON.stringify(chrome.header?.quickLinks, null, 2))
  console.log('header.ctaButtons:', JSON.stringify(chrome.header?.ctaButtons, null, 2))
  console.log('otherLogo:', chrome.otherLogo)
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
