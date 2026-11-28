import { getPayload } from 'payload'
import config from '../payload.config'

async function run() {
  const payload = await getPayload({ config })
  const h: any = await payload.findGlobal({ slug: 'header' as any }).catch(() => null)
  console.log('=== TEMPLATE 1 HEADER FULL ===')
  console.log(JSON.stringify(h, null, 2))
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
