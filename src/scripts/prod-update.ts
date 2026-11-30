/**
 * Turnkey production update runner.
 *
 * Runs on the production server after pulling/copying updated code + `.sync/migration-bundle/`:
 *   1. Dry-run validation (`migrate-prod.ts import`) — aborts cleanly before any writes if invalid
 *   2. Atomic DB + media migration (`migrate-prod.ts import --apply --merge-globals`)
 *      - Full JSON backup snapshot (+ pg_dump if installed) saved before commit
 *      - Strictly additive DDL (never drops/truncates/deletes)
 *      - Full transaction rollback on any error + post-commit count verification
 *   3. Production Next.js build (`payload generate:importmap` + `next build`) so new UI/CSS/JS go live
 *
 * Usage:
 *   npm run prod:update
 *   npm run prod:update -- --dry-run
 *   npm run prod:update -- --sync-globals --update-slugs=du-pages:home
 *   npm run prod:update -- --no-build
 */
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'

const args = process.argv.slice(2)
const hasFlag = (f: string) => args.includes(f)

const DRY_RUN = hasFlag('--dry-run')
const NO_BUILD = hasFlag('--no-build')
const NO_GLOBALS = hasFlag('--no-globals')

const TSX_CLI = path.resolve('node_modules/tsx/dist/cli.mjs')
const PAYLOAD_BIN = path.resolve('node_modules/payload/bin.js')
const NEXT_BIN = path.resolve('node_modules/next/dist/bin/next')
const MANIFEST_PATH = path.resolve('.sync/migration-bundle/manifest.json')
const HAS_ENV = fs.existsSync(path.resolve('.env'))

const fail = (msg: string): never => {
  console.error(`\n[prod:update] ERROR: ${msg}\n`)
  process.exit(1)
}

const runNode = (label: string, bin: string, binArgs: string[], envExtra?: Record<string, string>) => {
  console.log(`\n==> ${label}`)
  const res = spawnSync(process.execPath, [bin, ...binArgs], {
    stdio: 'inherit',
    env: { ...process.env, ...envExtra },
  })
  if (res.error) fail(`${label} failed to launch: ${res.error.message}`)
  if (res.status !== 0) fail(`${label} exited with code ${res.status}`)
}

if (!fs.existsSync(MANIFEST_PATH)) {
  fail(`Missing ${MANIFEST_PATH}. Run "npm run migrate:export" locally and copy .sync/migration-bundle/ to production.`)
}
if (!fs.existsSync(TSX_CLI)) {
  fail('Missing node_modules/tsx. Run "npm ci" or "pnpm install" first.')
}

// Pass through migrate flags cleanly while defaulting to --merge-globals unless --sync-globals or --no-globals is given.
const passthrough = args.filter((a) => !['--dry-run', '--no-build', '--no-globals', '--apply'].includes(a))
if (!NO_GLOBALS && !hasFlag('--sync-globals') && !hasFlag('--merge-globals')) {
  passthrough.push('--merge-globals')
}

const envFlags = HAS_ENV ? ['--env-file=.env'] : []
const migrateArgs = [...envFlags, 'src/scripts/migrate-prod.ts', 'import', ...passthrough]

// Step 1: Preflight dry run (zero writes)
runNode('Step 1/3: Dry-run validation (schema + data diff)', TSX_CLI, migrateArgs)

if (DRY_RUN) {
  console.log('\n[prod:update] Dry run complete (--dry-run). Zero changes were written to production.\n')
  process.exit(0)
}

// Step 2: Atomic apply inside one Postgres transaction (+ pre-migration backup snapshot)
runNode('Step 2/3: Applying additive schema, media & content migration', TSX_CLI, [...migrateArgs, '--apply'])

// Step 3: Rebuild Payload importmap & Next.js production bundle
if (!NO_BUILD) {
  if (!fs.existsSync(PAYLOAD_BIN) || !fs.existsSync(NEXT_BIN)) {
    fail('Missing payload/next binaries in node_modules. Install dependencies before building.')
  }
  runNode('Step 3/3a: Generating Payload import map', PAYLOAD_BIN, ['generate:importmap'], { PAYLOAD_PUSH: 'false' })
  runNode('Step 3/3b: Building Next.js production bundle', NEXT_BIN, ['build'], { PAYLOAD_PUSH: 'false' })
}

console.log('\n[prod:update] Complete!')
console.log('  - Report saved:  .sync/migration-bundle/report-applied.txt')
console.log('  - Backup saved:  .sync/migration-bundle/backups/')
if (!NO_BUILD) {
  console.log('  - Restart your production server process (e.g. pm2 / systemd / npm start) to serve the new build.\n')
}
