// Non-interactive schema push: accepts drizzle warnings (data loss) without prompting.
// Usage: npm run db:push            (push the current config)
//        npm run db:push -- --fresh (first drops every table/enum except the users ones, so drizzle
//                                    never has to ask "renamed or new column?" - content is re-created by import:proto)
process.env.PAYLOAD_PUSH = 'false'
import fs from 'fs'
import { getPayload } from 'payload'

const { default: config } = await import('../payload.config')
const payload = await getPayload({ config })
const db = payload.db as any
const run = (raw: string) => db.execute({ drizzle: db.drizzle, raw })

// Drop any orphaned draft tables from previous rename attempts
await run('drop table if exists "sub2" cascade;')
await run('drop table if exists "sub3" cascade;')
const oxTables = await run("select tablename from pg_tables where schemaname = 'public' and tablename like 'pages%ox%'")
for (const { tablename } of oxTables.rows) {
  await run(`drop table if exists "${tablename}" cascade;`)
}

if (process.argv.includes('--fresh')) {
  const keep = ['users', 'users_sessions', 'payload_kv', 'payload_migrations']
  const t = await run("select tablename from pg_tables where schemaname = 'public'")
  for (const { tablename } of t.rows) {
    if (!keep.includes(tablename)) await run(`drop table if exists "${tablename}" cascade`)
  }
  const e = await run(
    "select t.typname from pg_type t join pg_namespace n on n.oid = t.typnamespace where n.nspname = 'public' and t.typtype = 'e' and t.typname like 'enum\_%' and t.typname not like 'enum\_users\_%'",
  )
  for (const { typname } of e.rows) await run(`drop type if exists "${typname}" cascade`)
  fs.rmSync('public/media', { recursive: true, force: true }) // uploaded files belong to the dropped media table
  console.log('Dropped content tables/enums (users kept) and public/media.')
}

const { pushSchema } = db.requireDrizzleKit()
const { apply, warnings, hasDataLoss } = await pushSchema(
  db.schema,
  db.drizzle,
  db.schemaName ? [db.schemaName] : undefined,
  db.tablesFilter,
)
if (warnings.length) console.log('Accepting warnings:\n' + warnings.join('\n') + (hasDataLoss ? '\n(data loss)' : ''))
await apply()
console.log('Schema pushed.')
process.exit(0)
