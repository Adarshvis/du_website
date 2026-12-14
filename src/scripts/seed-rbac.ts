/**
 * Seeds default RBAC Roles (`admin-roles`), Invite & Routing Email templates (`admin-access-settings`),
 * and links existing legacy `users` (`role === 'admin'` -> Super Administrator, `role === 'editor'` -> Content Editor).
 *
 * Usage: pnpm seed:rbac [-- --force]
 */
process.env.PAYLOAD_PUSH = 'false'

import { getPayload } from 'payload'
import {
  DEFAULT_INVITE_EMAIL_HEADING,
  DEFAULT_INVITE_EMAIL_INTRO,
  DEFAULT_INVITE_EMAIL_SUBJECT,
  DEFAULT_ROUTING_EMAIL_HEADING,
  DEFAULT_ROUTING_EMAIL_INTRO,
  DEFAULT_ROUTING_EMAIL_SUBJECT,
} from '../globals/AdminAccessSettings'

const force = process.argv.includes('--force')

const DEFAULT_ROLES = [
  {
    name: 'Super Administrator',
    slug: 'super-admin',
    isSuperAdmin: true,
    description: 'Unrestricted access to all CMS modules, settings, user/role invites, and all student grievances.',
    grievancesAccess: 'full',
    grievanceSettingsAccess: 'manage',
    usersAndRolesAccess: 'full',
    duContentAccess: 'full',
    sharedContentAccess: 'full',
    menusAndThemeAccess: 'manage',
    supportAccess: 'full',
    mediaAccess: 'full',
    canUpdateGrievanceStatus: true,
    canReassignGrievance: true,
    canDeleteGrievance: true,
    grievanceScopeMode: 'all',
    grievanceMatchMode: 'match_configured',
    autoAssignNewGrievances: false,
    sendEmailOnRoute: true,
    sendBellOnRoute: true,
  },
  {
    name: 'Department Grievance Officer',
    slug: 'department-grievance-officer',
    isSuperAdmin: false,
    description:
      'Access restricted to Student Grievances matching the departments/categories configured on the Role or User profile, plus own Account credentials.',
    grievancesAccess: 'manage',
    grievanceSettingsAccess: 'none',
    usersAndRolesAccess: 'none',
    duContentAccess: 'none',
    sharedContentAccess: 'none',
    menusAndThemeAccess: 'none',
    supportAccess: 'none',
    mediaAccess: 'none',
    canUpdateGrievanceStatus: true,
    canReassignGrievance: false,
    canDeleteGrievance: false,
    grievanceScopeMode: 'scoped',
    grievanceMatchMode: 'match_configured',
    autoAssignNewGrievances: true,
    sendEmailOnRoute: true,
    sendBellOnRoute: true,
  },
  {
    name: 'Examination Grievance Officer',
    slug: 'examination-grievance-officer',
    isSuperAdmin: false,
    description: 'Handles Examination & Result grievances automatically upon submission.',
    grievancesAccess: 'manage',
    grievanceSettingsAccess: 'none',
    usersAndRolesAccess: 'none',
    duContentAccess: 'none',
    sharedContentAccess: 'none',
    menusAndThemeAccess: 'none',
    supportAccess: 'none',
    mediaAccess: 'none',
    canUpdateGrievanceStatus: true,
    canReassignGrievance: false,
    canDeleteGrievance: false,
    grievanceScopeMode: 'scoped',
    grievanceMatchMode: 'match_configured',
    allowedCategoryGroups: ['13'],
    allowedCategories: ['24', '25', '2'],
    subjectKeywords: 'exam, marksheet, revaluation, result, admit card',
    autoAssignNewGrievances: true,
    sendEmailOnRoute: true,
    sendBellOnRoute: true,
  },
  {
    name: 'Admissions Grievance Officer',
    slug: 'admissions-grievance-officer',
    isSuperAdmin: false,
    description: 'Handles Admissions & CSAS reservation/policy grievances automatically upon submission.',
    grievancesAccess: 'manage',
    grievanceSettingsAccess: 'none',
    usersAndRolesAccess: 'none',
    duContentAccess: 'none',
    sharedContentAccess: 'none',
    menusAndThemeAccess: 'none',
    supportAccess: 'none',
    mediaAccess: 'none',
    canUpdateGrievanceStatus: true,
    canReassignGrievance: false,
    canDeleteGrievance: false,
    grievanceScopeMode: 'scoped',
    grievanceMatchMode: 'match_configured',
    allowedCategoryGroups: ['9'],
    allowedCategories: ['14', '15', '16', '17', '1'],
    subjectKeywords: 'admission, csas, cutoff, seat allocation',
    autoAssignNewGrievances: true,
    sendEmailOnRoute: true,
    sendBellOnRoute: true,
  },
  {
    name: 'CMS Content Editor',
    slug: 'content-editor',
    isSuperAdmin: false,
    description: 'Creates and updates Template 1–5 pages, news, events, notices, and media assets.',
    grievancesAccess: 'none',
    grievanceSettingsAccess: 'none',
    usersAndRolesAccess: 'none',
    duContentAccess: 'manage',
    sharedContentAccess: 'manage',
    menusAndThemeAccess: 'none',
    supportAccess: 'none',
    mediaAccess: 'manage',
    canUpdateGrievanceStatus: false,
    canReassignGrievance: false,
    canDeleteGrievance: false,
    grievanceScopeMode: 'none',
    autoAssignNewGrievances: false,
    sendEmailOnRoute: false,
    sendBellOnRoute: false,
  },
  {
    name: 'Support Helpdesk Agent',
    slug: 'support-agent',
    isSuperAdmin: false,
    description: 'Manages helpdesk tickets, support clients, and inbox replies.',
    grievancesAccess: 'none',
    grievanceSettingsAccess: 'none',
    usersAndRolesAccess: 'none',
    duContentAccess: 'none',
    sharedContentAccess: 'none',
    menusAndThemeAccess: 'none',
    supportAccess: 'manage',
    mediaAccess: 'none',
    canUpdateGrievanceStatus: false,
    canReassignGrievance: false,
    canDeleteGrievance: false,
    grievanceScopeMode: 'none',
    autoAssignNewGrievances: false,
    sendEmailOnRoute: false,
    sendBellOnRoute: false,
  },
]

const run = async () => {
  const { default: config } = await import('../payload.config')
  const payload = await getPayload({ config })

  // 1. Seed default Invite & Routing settings
  const accessSettings = (await payload
    .findGlobal({ slug: 'admin-access-settings' as any, depth: 0 })
    .catch(() => null)) as Record<string, any> | null

  if (!accessSettings?.inviteEmailSubject || force) {
    await payload.updateGlobal({
      slug: 'admin-access-settings' as any,
      data: {
        inviteExpiryHours: 72,
        inviteButtonLabel: 'Accept Invite & Set Credentials',
        inviteEmailSubject: DEFAULT_INVITE_EMAIL_SUBJECT,
        inviteEmailHeading: DEFAULT_INVITE_EMAIL_HEADING,
        inviteEmailIntro: DEFAULT_INVITE_EMAIL_INTRO,
        inviteEmailFooter:
          'If you did not expect this invitation, please contact the University of Delhi CMS Administrator.',
        sendOfficerRoutingEmails: true,
        alwaysNotifySuperAdmins: true,
        officerEmailSubject: DEFAULT_ROUTING_EMAIL_SUBJECT,
        officerEmailHeading: DEFAULT_ROUTING_EMAIL_HEADING,
        officerEmailIntro: DEFAULT_ROUTING_EMAIL_INTRO,
      } as any,
    })
    console.log('[seed:rbac] Seeded admin-access-settings defaults')
  }

  // 2. Seed default roles idempotently
  const roleBySlug = new Map<string, string | number>()
  for (const r of DEFAULT_ROLES) {
    const existing = await payload.find({
      collection: 'admin-roles' as any,
      where: { slug: { equals: r.slug } },
      limit: 1,
      depth: 0,
    })
    if (existing.docs[0]) {
      if (force) {
        await payload.update({
          collection: 'admin-roles' as any,
          id: existing.docs[0].id,
          data: r as any,
        })
      }
      roleBySlug.set(r.slug, existing.docs[0].id)
      console.log(`[seed:rbac] Role exists: ${r.slug}`)
    } else {
      const created = await payload.create({
        collection: 'admin-roles' as any,
        data: r as any,
      })
      roleBySlug.set(r.slug, created.id)
      console.log(`[seed:rbac] Created role: ${r.slug}`)
    }
  }

  // 3. Migrate any existing users lacking assignedRole
  const usersRes = await payload.find({
    collection: 'users',
    limit: 500,
    depth: 0,
  })
  const superAdminId = roleBySlug.get('super-admin')
  const editorId = roleBySlug.get('content-editor')

  for (const u of usersRes.docs as Record<string, any>[]) {
    if (u.assignedRole) continue
    const targetRoleId = u.role === 'admin' ? superAdminId : editorId
    if (!targetRoleId) continue
    await payload.update({
      collection: 'users',
      id: u.id,
      data: {
        assignedRole: targetRoleId,
        inviteStatus: u.inviteStatus || 'active',
      } as any,
      context: { skipAutoInvite: true },
    })
    console.log(`[seed:rbac] Linked user ${u.email} -> ${u.role === 'admin' ? 'super-admin' : 'content-editor'}`)
  }

  console.log('[seed:rbac] Complete!')
  process.exit(0)
}

run().catch((err) => {
  console.error('[seed:rbac] Fatal:', err)
  process.exit(1)
})
