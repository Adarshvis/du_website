// Starts Next.js on the port defined in the environment.
// Next.js cannot read PORT from .env itself (the server boots before .env is loaded),
// so this wrapper loads .env first and passes the port explicitly.
// Usage: node src/scripts/next.mjs <dev|start> [...next args]
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'

if (existsSync('.env')) process.loadEnvFile('.env')

function resolvePort() {
  if (process.env.PORT) return process.env.PORT
  if (process.env.NEXT_PUBLIC_SERVER_URL) {
    try {
      const { port } = new URL(process.env.NEXT_PUBLIC_SERVER_URL)
      if (port) return port
    } catch {
      // fall through to the error below
    }
  }
  return null
}

const port = resolvePort()
if (!port) {
  console.error('No port configured. Set PORT (or include a port in NEXT_PUBLIC_SERVER_URL) in .env.')
  process.exit(1)
}
process.env.PORT = port

const nextBin = createRequire(import.meta.url).resolve('next/dist/bin/next')
const child = spawn(process.execPath, [nextBin, ...process.argv.slice(2), '-p', port], { stdio: 'inherit' })
child.on('exit', (code, signal) => (signal ? process.kill(process.pid, signal) : process.exit(code ?? 0)))
