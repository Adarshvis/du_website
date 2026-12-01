// Schema push limited to Template 4 ("unique"): creates the uq-* tables / enums, the locked-document
// relation columns for uq-pages / uq-media and the 'unique' Site template option — and NOTHING else.
// Any other pending difference between the config and the database (drift on Template 1–3 tables)
// is listed but left untouched; use `npm run db:check` / `npm run db:push` for those, as before.
//
// Usage: npm run db:push:unique            apply
//        npm run db:push:unique -- --dry   print what would run
process.env.PAYLOAD_PUSH = 'false'
import { getPayload } from 'payload'

const dry = process.argv.includes('--dry')
const { default: config } = await import('../payload.config')
const payload = await getPayload({ config })
const db = payload.db as any

const { pushSchema } = db.requireDrizzleKit()
const { statementsToExecute } = await pushSchema(db.schema, db.drizzle, db.schemaName ? [db.schemaName] : undefined, db.tablesFilter)

const UNIQUE = /"(enum_)?uq_|"uq_(pages|media)_id"|ADD VALUE 'unique'/
// Never run anything destructive, even on uq tables ("ON DELETE cascade" in a foreign key is fine).
const DESTRUCTIVE = /^\s*(DROP|TRUNCATE|DELETE)\b|\bDROP\s+(TABLE|COLUMN|TYPE|CONSTRAINT|INDEX|VALUE)\b/i
const mine = (statementsToExecute as string[]).filter((s) => UNIQUE.test(s) && !DESTRUCTIVE.test(s))
const skipped = (statementsToExecute as string[]).length - mine.length

console.log(`${mine.length} Template 4 statement(s); ${skipped} other pending statement(s) left untouched.`)
if (dry) {
  console.log(mine.join('\n'))
  process.exit(0)
}
// drizzle re-proposes foreign keys whose 63-char-truncated name it cannot match (the same
// permanent "drift" the ox tables show); "already exists" is therefore skipped, not fatal.
const ALREADY_EXISTS = new Set(['42710', '42P07'])
let skippedExisting = 0
for (const sql of mine) {
  try {
    await db.execute({ drizzle: db.drizzle, raw: sql })
  } catch (e: any) {
    if (!ALREADY_EXISTS.has(e?.cause?.code)) throw e
    skippedExisting++
  }
}
console.log(`Template 4 schema pushed (${skippedExisting} already-existing object(s) skipped).`)
process.exit(0)
