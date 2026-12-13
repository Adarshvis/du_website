/**
 * Protected maintenance dispatcher for @consilioweb/payload-support time-based workflows.
 * Call via cron with header `x-cron-secret: <CRON_SECRET>` (or `Authorization: Bearer <CRON_SECRET>`).
 * Supports `?task=frequent|daily|all` (default: `all`).
 */
import { createHash, timingSafeEqual } from 'node:crypto'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

function verifyCronSecret(req: Request): boolean {
  const expected = process.env.CRON_SECRET
  if (!expected) return false
  const headerSecret = req.headers.get('x-cron-secret')
  const bearer = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim()
  const provided = headerSecret || bearer
  if (!provided) return false
  const a = createHash('sha256').update(provided).digest()
  const b = createHash('sha256').update(expected).digest()
  return timingSafeEqual(a, b)
}

async function callPluginCronEndpoint(origin: string, path: string, method: 'GET' | 'POST', secret: string) {
  try {
    const res = await fetch(`${origin}${path}`, {
      method,
      headers: { 'x-cron-secret': secret },
      cache: 'no-store',
    })
    const body = await res.json().catch(() => null)
    return { ok: res.ok, status: res.status, body }
  } catch (err) {
    return { ok: false, status: 500, error: err instanceof Error ? err.message : 'Request failed' }
  }
}

async function runSlaBreachSweep() {
  const payload = await getPayload({ config: configPromise })
  const now = new Date()
  const tickets = await payload.find({
    collection: 'tickets' as any,
    where: {
      and: [
        { status: { in: ['open', 'waiting_client'] } },
        { or: [{ slaFirstResponseDue: { exists: true } }, { slaResolutionDue: { exists: true } }] },
      ],
    },
    limit: 500,
    depth: 0,
    overrideAccess: true,
  })

  let newlyBreached = 0

  for (const t of tickets.docs as any[]) {
    const updates: Record<string, unknown> = {}
    const breachedReasons: string[] = []

    if (t.slaFirstResponseDue && !t.firstResponseAt && !t.slaFirstResponseBreached) {
      if (now > new Date(t.slaFirstResponseDue)) {
        updates.slaFirstResponseBreached = true
        breachedReasons.push('first response')
      }
    }

    if (t.slaResolutionDue && !t.slaResolutionBreached) {
      const pausedMs = t.slaPausedAt ? Math.max(0, now.getTime() - new Date(t.slaPausedAt).getTime()) : 0
      const deadline = new Date(new Date(t.slaResolutionDue).getTime() + pausedMs)
      if (now > deadline) {
        updates.slaResolutionBreached = true
        breachedReasons.push('resolution')
      }
    }

    if (Object.keys(updates).length > 0) {
      await payload.update({
        collection: 'tickets' as any,
        id: t.id,
        data: updates as any,
        overrideAccess: true,
        context: { skipAutomation: true },
      })
      newlyBreached++
      await payload
        .create({
          collection: 'admin-notifications' as any,
          data: {
            title: `SLA breached (${breachedReasons.join(' & ')}): ${t.ticketNumber || `#${t.id}`}`,
            message: t.subject || 'Ticket exceeded SLA target.',
            type: 'sla_alert',
            link: `/du-admin/support/ticket?id=${t.id}`,
            read: false,
          } as any,
          overrideAccess: true,
        })
        .catch(() => {})
    }
  }

  return { checked: tickets.docs.length, newlyBreached }
}

async function pruneOldSupportLogs() {
  const payload = await getPayload({ config: configPromise })
  const authDays = Number(process.env.SUPPORT_AUTH_LOG_DAYS) > 0 ? Number(process.env.SUPPORT_AUTH_LOG_DAYS) : 180
  const emailDays = Number(process.env.SUPPORT_EMAIL_LOG_DAYS) > 0 ? Number(process.env.SUPPORT_EMAIL_LOG_DAYS) : 365
  const now = Date.now()
  const authCutoff = new Date(now - authDays * 86_400_000).toISOString()
  const emailCutoff = new Date(now - emailDays * 86_400_000).toISOString()

  const [authRes, emailRes] = await Promise.all([
    payload.delete({
      collection: 'auth-logs' as any,
      where: { createdAt: { less_than: authCutoff } },
      overrideAccess: true,
    }).catch(() => ({ docs: [] })),
    payload.delete({
      collection: 'email-logs' as any,
      where: { createdAt: { less_than: emailCutoff } },
      overrideAccess: true,
    }).catch(() => ({ docs: [] })),
  ])

  return {
    authLogsPurged: Array.isArray(authRes.docs) ? authRes.docs.length : 0,
    emailLogsPurged: Array.isArray(emailRes.docs) ? emailRes.docs.length : 0,
  }
}

async function handleCron(req: Request) {
  if (!verifyCronSecret(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const secret = process.env.CRON_SECRET!
  const url = new URL(req.url)
  const task = url.searchParams.get('task') || 'all'
  const origin = url.origin
  const results: Record<string, unknown> = { task, ranAt: new Date().toISOString() }

  if (task === 'frequent' || task === 'all') {
    results.slaSweep = await runSlaBreachSweep()
    results.scheduledReplies = await callPluginCronEndpoint(origin, '/api/support/process-scheduled', 'POST', secret)
    results.unsnooze = await callPluginCronEndpoint(origin, '/api/support/process-snooze', 'POST', secret)
  }

  if (task === 'daily' || task === 'all') {
    results.autoClose = await callPluginCronEndpoint(origin, '/api/support/auto-close', 'GET', secret)
    results.digests = await callPluginCronEndpoint(origin, '/api/support/process-digests', 'POST', secret)
    results.logPurge = await pruneOldSupportLogs()
  }

  return NextResponse.json({ ok: true, results })
}

export async function GET(req: Request) {
  return handleCron(req)
}

export async function POST(req: Request) {
  return handleCron(req)
}
