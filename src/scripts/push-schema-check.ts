// Dry run of `npm run db:push`: prints the SQL the schema push WOULD run, without changing anything.
// Usage: npm run db:check
process.env.PAYLOAD_PUSH = 'false'
import { getPayload } from 'payload'

const { default: config } = await import('../payload.config')
const payload = await getPayload({ config })
const db = payload.db as any

const dbName = new URL(process.env.DATABASE_URI || 'postgresql://x@127.0.0.1:5432/du_cms').pathname.slice(1)
console.log(`\nChecking database: ${dbName}\n`)

const { pushSchema } = db.requireDrizzleKit()
const { statementsToExecute, warnings, hasDataLoss } = await pushSchema(
  db.schema,
  db.drizzle,
  db.schemaName ? [db.schemaName] : undefined,
  db.tablesFilter,
)

console.log('--- SQL that would run ---')
console.log(statementsToExecute.length ? statementsToExecute.join('\n') : '(nothing - schema already up to date)')
console.log('\n--- Warnings ---')
console.log(warnings.length ? warnings.join('\n') : 'none')
console.log(hasDataLoss ? '\n❌ DATA LOSS - do NOT run db:push. Send this output for review.' : '\n✅ Safe to run: npm run db:push')
process.exit(0)
