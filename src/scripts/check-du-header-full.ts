import { getPayload } from 'payload'
import config from '../payload.config'

async function run() {
  const payload = await getPayload({ config })
  const d: any = await payload.findGlobal({ slug: 'du-header' as any }).catch(() => null)
  console.log('KEYS in du-header:', Object.keys(d || {}))
  console.log('directories length:', d?.directories?.length)
  console.log('nav length:', d?.nav?.length)
  console.log('branding:', d?.branding)
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
