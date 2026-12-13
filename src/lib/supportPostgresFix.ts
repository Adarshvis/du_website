import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, CollectionBeforeChangeHook, Config, Endpoint, Plugin } from 'payload'

const KB_CATEGORIES = ['getting-started', 'tickets', 'account', 'billing', 'technical', 'general'] as const
const DIACRITICS_RE = /[\u0300-\u036f]/g
const normalizeKbText = (s: string) => s.toLowerCase().normalize('NFD').replace(DIACRITICS_RE, '')
const tokenizeKb = (q: string) =>
  normalizeKbText(q)
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2)

function lexicalToPlain(richText: unknown): string {
  const parts: string[] = []
  const visit = (node: unknown): void => {
    if (!node || typeof node !== 'object') return
    const rec = node as Record<string, unknown>
    if (typeof rec.text === 'string') parts.push(rec.text)
    if (Array.isArray(rec.children)) for (const c of rec.children) visit(c)
    if (rec.root) visit(rec.root)
  }
  visit(richText)
  return parts.join(' ').replace(/\s+/g, ' ').trim()
}

function buildKbExcerpt(plain: string, maxChars = 160): string {
  if (!plain) return ''
  if (plain.length <= maxChars) return plain
  const slice = plain.slice(0, maxChars + 1)
  const lastSpace = slice.lastIndexOf(' ')
  const cut = lastSpace > 60 ? slice.slice(0, lastSpace) : slice.slice(0, maxChars)
  return `${cut.trim()}…`
}

/**
 * Replaces the plugin's `/support/kb/search` endpoint whose `{ category: { contains: t } }`
 * filter raises a PostgreSQL enum ILIKE error (`operator does not exist: enum ~~* unknown`).
 */
const safeKbSearchEndpoint: Endpoint = {
  path: '/support/kb/search',
  method: 'get',
  handler: async (req) => {
    try {
      const url = new URL(req.url || '', 'http://localhost')
      const q = (url.searchParams.get('q') || '').trim()
      const limitRaw = Number.parseInt(url.searchParams.get('limit') || '5', 10)
      const limit = Math.min(Math.max(Number.isNaN(limitRaw) ? 5 : limitRaw, 1), 10)

      if (!q || q.length < 3) {
        return Response.json({ results: [], total: 0 })
      }
      const tokens = tokenizeKb(q)
      if (tokens.length === 0) {
        return Response.json({ results: [], total: 0 })
      }

      const orClauses: Record<string, unknown>[] = [{ title: { contains: q } }]
      for (const t of tokens) {
        orClauses.push({ title: { contains: t } })
      }
      const matchedCats = KB_CATEGORIES.filter((cat) => tokens.some((t) => cat.includes(t)))
      if (matchedCats.length > 0) {
        orClauses.push({ category: { in: matchedCats } })
      }

      const res = await req.payload.find({
        collection: 'knowledge-base' as any,
        where: {
          and: [{ published: { equals: true } }, { or: orClauses }],
        } as any,
        limit: Math.max(limit * 3, 10),
        depth: 0,
        overrideAccess: true,
      })

      const results = (res.docs as any[])
        .map((a) => {
          const title = String(a.title || '')
          const category = String(a.category || '')
          const titleN = normalizeKbText(title)
          const categoryN = normalizeKbText(category)
          let score = 0
          for (const t of tokens) {
            if (titleN.includes(t)) score += 2
            if (categoryN.includes(t)) score += 1
          }
          return {
            id: a.id,
            title,
            slug: a.slug,
            category,
            excerpt: buildKbExcerpt(lexicalToPlain(a.body), 160),
            score,
          }
        })
        .filter((r) => r.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)

      return Response.json({ results, total: results.length })
    } catch (error) {
      console.error('[kb-search] Error:', error)
      return Response.json({ error: 'Internal server error' }, { status: 500 })
    }
  },
}

const SUPPORT_SLUGS = new Set([
  'tickets',
  'ticket-messages',
  'ticket-activity-log',
  'ticket-collaborators',
  'satisfaction-surveys',
  'ticket-feedback',
  'sla-policies',
  'time-entries',
  'support-clients',
  'pending-emails',
  'notification-queue',
  'automation-rules',
])

const TX_WRITE_METHODS = new Set(['create', 'update', 'delete'])

/**
 * Ensures Payload Local API writes (`create`, `update`, `delete`) triggered inside
 * `@consilioweb/payload-support` collection hooks inherit the ambient `req` transaction while the
 * hook is executing synchronously/sequentially.
 *
 * Without this, PostgreSQL deadlocks when a `ticket-messages` `afterChange` hook opens a separate
 * pool connection to `UPDATE tickets` while the outer `INSERT INTO ticket_messages` transaction
 * still holds a `FOR KEY SHARE` row lock on `tickets(id)`.
 */
function wrapHookWithReqTx<T extends CollectionBeforeChangeHook | CollectionAfterChangeHook | CollectionAfterDeleteHook>(
  hook: T,
): T {
  const wrapped = async (args: any) => {
    const req = args?.req
    const payload = req?.payload
    if (!req?.transactionID || !payload) {
      return hook(args)
    }

    let inHook = true
    const proxiedPayload = new Proxy(payload, {
      get(target, prop, receiver) {
        if (typeof prop === 'string' && TX_WRITE_METHODS.has(prop)) {
          const orig = Reflect.get(target, prop, receiver)
          if (typeof orig === 'function') {
            return async (opts: Record<string, unknown> = {}) => {
              if (!inHook || !req.transactionID || opts.req !== undefined) {
                return orig.call(target, opts)
              }
              if (opts.overrideAccess === true) {
                const prevContext = req.context
                try {
                  return await orig.call(target, {
                    ...opts,
                    req,
                    context: {
                      ...((opts.context as Record<string, unknown>) || {}),
                      _duSupportInternalHook: true,
                    },
                  })
                } finally {
                  req.context = prevContext
                }
              }
              return orig.call(target, { ...opts, req })
            }
          }
        }
        return Reflect.get(target, prop, receiver)
      },
    })

    const proxiedReq = new Proxy(req, {
      get(target, prop, receiver) {
        if (prop === 'payload') return proxiedPayload
        return Reflect.get(target, prop, receiver)
      },
    })

    try {
      return await hook({ ...args, req: proxiedReq })
    } finally {
      inHook = false
    }
  }
  return wrapped as T
}

function wrapBeforeChangeSkipClientRestrict(hook: CollectionBeforeChangeHook): CollectionBeforeChangeHook {
  return (args) => {
    if (args?.req?.context?._duSupportInternalHook === true && args.req?.user) {
      const systemReq = new Proxy(args.req, {
        get(target, prop, receiver) {
          if (prop === 'user') return undefined
          return Reflect.get(target, prop, receiver)
        },
      })
      return hook({ ...args, req: systemReq })
    }
    return hook(args)
  }
}

export function supportPostgresTransactionFix(): Plugin {
  return (incomingConfig: Config): Config => {
    const collections = (incomingConfig.collections || []).map((col) => {
      if (!SUPPORT_SLUGS.has(col.slug) || !col.hooks) return col
      return {
        ...col,
        hooks: {
          ...col.hooks,
          ...(col.slug === 'tickets' && Array.isArray(col.hooks.beforeChange)
            ? { beforeChange: col.hooks.beforeChange.map((h) => wrapBeforeChangeSkipClientRestrict(h)) }
            : {}),
          ...(Array.isArray(col.hooks.afterChange)
            ? { afterChange: col.hooks.afterChange.map((h) => wrapHookWithReqTx(h)) }
            : {}),
          ...(Array.isArray(col.hooks.afterDelete)
            ? { afterDelete: col.hooks.afterDelete.map((h) => wrapHookWithReqTx(h)) }
            : {}),
        },
      }
    })
    const endpoints = (incomingConfig.endpoints || []).map((ep) =>
      ep.path === '/support/kb/search' && ep.method === 'get' ? safeKbSearchEndpoint : ep,
    )
    return {
      ...incomingConfig,
      collections,
      endpoints,
    }
  }
}
