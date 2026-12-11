import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, CollectionBeforeChangeHook, Config, Plugin } from 'payload'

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
            return (opts: Record<string, unknown> = {}) => {
              if (!inHook || !req.transactionID || opts.req !== undefined) {
                return orig.call(target, opts)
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

export function supportPostgresTransactionFix(): Plugin {
  return (incomingConfig: Config): Config => {
    const collections = (incomingConfig.collections || []).map((col) => {
      if (!SUPPORT_SLUGS.has(col.slug) || !col.hooks) return col
      return {
        ...col,
        hooks: {
          ...col.hooks,
          ...(Array.isArray(col.hooks.afterChange)
            ? { afterChange: col.hooks.afterChange.map((h) => wrapHookWithReqTx(h)) }
            : {}),
          ...(Array.isArray(col.hooks.afterDelete)
            ? { afterDelete: col.hooks.afterDelete.map((h) => wrapHookWithReqTx(h)) }
            : {}),
        },
      }
    })
    return {
      ...incomingConfig,
      collections,
    }
  }
}
