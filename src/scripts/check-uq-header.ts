import { getPayload } from 'payload'
import config from '../payload.config'

async function run() {
  const payload = await getPayload({ config })
  const uqHeader: any = await payload.findGlobal({ slug: 'unique-header' as any }).catch(() => null)
  console.log('=== UNIQUE HEADER ===')
  console.log('megaMenu:', JSON.stringify(uqHeader?.megaMenu?.items?.map((i: any) => ({ label: i.label, url: i.url })), null, 2))
  const oxHeader: any = await payload.findGlobal({ slug: 'ox-header' as any }).catch(() => null)
  console.log('=== OX HEADER ===')
  console.log('megaMenu:', JSON.stringify(oxHeader?.megaMenu?.items?.map((i: any) => ({ label: i.label, url: i.url })), null, 2))
  const duHeader: any = await payload.findGlobal({ slug: 'du-header' as any }).catch(() => null)
  console.log('=== DU HEADER ===')
  console.log('nav:', JSON.stringify(duHeader?.nav?.map((i: any) => ({ label: i.label, url: i.url })), null, 2))
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
