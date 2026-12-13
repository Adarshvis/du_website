import type { Access, CollectionConfig, GlobalConfig } from 'payload'
import {
  canWriteCollection,
  canUpdateGlobal,
  hasModuleAccess,
  isCollectionHidden,
  isGlobalHidden,
  type AccessTier,
  type ModuleKey,
} from './rbac'

const COLLECTION_MODULES: Record<string, { mod: ModuleKey; createTier?: AccessTier; deleteTier?: AccessTier }> = {
  'du-pages': { mod: 'duContent', createTier: 'manage', deleteTier: 'full' },
  'du-notices': { mod: 'duContent', createTier: 'manage', deleteTier: 'full' },
  pages: { mod: 'sharedContent', createTier: 'manage', deleteTier: 'full' },
  'ox-pages': { mod: 'sharedContent', createTier: 'manage', deleteTier: 'full' },
  'ub-pages': { mod: 'sharedContent', createTier: 'manage', deleteTier: 'full' },
  'uq-pages': { mod: 'sharedContent', createTier: 'manage', deleteTier: 'full' },
  news: { mod: 'sharedContent', createTier: 'manage', deleteTier: 'full' },
  events: { mod: 'sharedContent', createTier: 'manage', deleteTier: 'full' },
  locations: { mod: 'sharedContent', createTier: 'manage', deleteTier: 'full' },
  media: { mod: 'media', createTier: 'manage', deleteTier: 'full' },
  'ox-media': { mod: 'media', createTier: 'manage', deleteTier: 'full' },
  'ub-media': { mod: 'media', createTier: 'manage', deleteTier: 'full' },
  'uq-media': { mod: 'media', createTier: 'manage', deleteTier: 'full' },
  'du-media': { mod: 'media', createTier: 'manage', deleteTier: 'full' },
}

const GLOBAL_MODULES: Record<string, { mod: ModuleKey; updateTier?: AccessTier }> = {
  'du-grievance-settings': { mod: 'grievanceSettings', updateTier: 'manage' },
  alerts: { mod: 'menusAndTheme', updateTier: 'manage' },
  header: { mod: 'menusAndTheme', updateTier: 'manage' },
  footer: { mod: 'menusAndTheme', updateTier: 'manage' },
  'site-settings': { mod: 'menusAndTheme', updateTier: 'manage' },
  'ox-theme-settings': { mod: 'menusAndTheme', updateTier: 'manage' },
  'ox-header': { mod: 'menusAndTheme', updateTier: 'manage' },
  'ox-footer': { mod: 'menusAndTheme', updateTier: 'manage' },
  'ub-theme-settings': { mod: 'menusAndTheme', updateTier: 'manage' },
  'ub-header': { mod: 'menusAndTheme', updateTier: 'manage' },
  'ub-footer': { mod: 'menusAndTheme', updateTier: 'manage' },
  'uq-theme-settings': { mod: 'menusAndTheme', updateTier: 'manage' },
  'uq-header': { mod: 'menusAndTheme', updateTier: 'manage' },
  'uq-footer': { mod: 'menusAndTheme', updateTier: 'manage' },
  'du-theme-settings': { mod: 'menusAndTheme', updateTier: 'manage' },
  'du-header': { mod: 'menusAndTheme', updateTier: 'manage' },
  'du-footer': { mod: 'menusAndTheme', updateTier: 'manage' },
}

const SUPPORT_ADMIN_SLUGS = new Set([
  'sla-policies',
  'automation-rules',
  'webhook-endpoints',
  'auth-logs',
  'email-logs',
  'support-teams',
  'ticket-statuses',
])

const SUPPORT_AGENT_SLUGS = new Set([
  'tickets',
  'ticket-messages',
  'support-clients',
  'canned-responses',
  'ticket-activity-log',
  'satisfaction-surveys',
  'knowledge-base',
  'chat-messages',
  'pending-emails',
  'macros',
  'ticket-feedback',
  'ticket-collaborators',
  'notification-queue',
  'push-subscriptions',
  'time-entries',
  'counters',
  'rate-limits',
  'client-summaries',
])

export function applyRbacToCollections(collections: CollectionConfig[]): CollectionConfig[] {
  return collections.map((col) => {
    const rule = COLLECTION_MODULES[col.slug]
    if (!rule) return col
    return {
      ...col,
      admin: {
        ...col.admin,
        hidden: isCollectionHidden(rule.mod, 'view'),
      },
      access: {
        ...col.access,
        // Public pages & media remain readable by SSR / anonymous visitors
        read: col.access?.read ?? (() => true),
        create: canWriteCollection(rule.mod, rule.createTier ?? 'manage'),
        update: canWriteCollection(rule.mod, rule.createTier ?? 'manage'),
        delete: canWriteCollection(rule.mod, rule.deleteTier ?? 'full'),
      },
    }
  })
}

export function applyRbacToGlobals(globals: GlobalConfig[]): GlobalConfig[] {
  return globals.map((g) => {
    const rule = GLOBAL_MODULES[g.slug]
    if (!rule) return g
    return {
      ...g,
      admin: {
        ...g.admin,
        hidden: isGlobalHidden(rule.mod, 'view'),
      },
      access: {
        ...g.access,
        read: g.access?.read ?? (() => true),
        update: canUpdateGlobal(rule.mod, rule.updateTier ?? 'manage'),
      },
    }
  })
}

function wrapSupportAccess(original: Access | undefined, requiredTier: AccessTier): Access {
  return async (args) => {
    const user = args.req?.user as Record<string, any> | null | undefined
    // If logged in as a CMS Staff/Officer account (`users`), enforce support RBAC strictly!
    if (user?.collection === 'users') {
      if (!hasModuleAccess(user, 'support', requiredTier)) return false
    }
    if (original) return original(args)
    return Boolean(user && user.collection === 'users' && hasModuleAccess(user, 'support', requiredTier))
  }
}

export function applyRbacToSupportCollection(col: CollectionConfig): CollectionConfig {
  const isAdminOnly = SUPPORT_ADMIN_SLUGS.has(col.slug)
  const isSupportCol = isAdminOnly || SUPPORT_AGENT_SLUGS.has(col.slug)
  if (!isSupportCol) return col

  const minReadTier: AccessTier = isAdminOnly ? 'full' : 'view'
  const minWriteTier: AccessTier = isAdminOnly ? 'full' : 'manage'
  const minDeleteTier: AccessTier = 'full'

  const baseHidden = col.admin?.hidden
  const rbacHidden = ({ user }: { user: any }) => {
    if (!hasModuleAccess(user, 'support', minReadTier)) return true
    if (typeof baseHidden === 'function') return baseHidden({ user })
    return Boolean(baseHidden)
  }

  return {
    ...col,
    admin: {
      ...col.admin,
      hidden: col.slug === 'knowledge-base' ? isCollectionHidden('support', 'view') : rbacHidden,
    },
    access: {
      ...col.access,
      read: wrapSupportAccess(col.access?.read, minReadTier),
      create: wrapSupportAccess(col.access?.create, minWriteTier),
      update: wrapSupportAccess(col.access?.update, minWriteTier),
      delete: wrapSupportAccess(col.access?.delete, minDeleteTier),
    },
  }
}
