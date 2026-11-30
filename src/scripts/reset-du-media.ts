// Deletes every du-media record (local dev only), so `npm run seed:du` can re-upload cleanly.
// Run:  npx tsx --env-file=.env src/scripts/reset-du-media.ts
import { getPayload } from 'payload'
import config from '../payload.config'

const payload = await getPayload({ config })
const { docs } = await payload.find({ collection: 'du-media', limit: 1000, depth: 0, trash: true } as any)
for (const d of docs as any[]) await payload.delete({ collection: 'du-media', id: d.id, trash: true } as any)
console.log(`deleted ${docs.length} du-media records`)
process.exit(0)
