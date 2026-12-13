/**
 * Isomorphic Role-Based Access Control (RBAC) helpers shared between:
 *  - Payload server `access.*` rules & database `Where` scopes
 *  - Payload Admin UI `admin.hidden({ user })` navigation filtering
 *  - Client React components (`SupportNavLinks`, `AdminNotificationBell`)
 *
 * IMPORTANT: Keep this file strictly free of Node built-ins (`node:*`, `fs`, `crypto`)
 * and Payload server imports so Next.js can bundle it safely in client admin views.
 */

export type ModuleKey =
  | 'grievances'
  | 'grievanceSettings'
  | 'duContent'
  | 'sharedContent'
  | 'menusAndTheme'
  | 'support'
  | 'usersAndRoles'
  | 'media'

export type AccessTier = 'none' | 'view' | 'manage' | 'full'

export type GrievanceScopeMode = 'all' | 'scoped' | 'assigned_only' | 'none'
export type GrievanceMatchMode = 'match_configured' | 'strict_all'

export interface GrievanceScopeRules {
  mode: GrievanceScopeMode
  matchMode: GrievanceMatchMode
  orgUnitCodes: string[]
  colleges: string[]
  categoryGroups: string[]
  categories: string[]
  memberTypes: string[]
  studentLevels: string[]
  keywords: string[]
}

export interface EffectivePermissions {
  isAuthenticated: boolean
  isActive: boolean
  isSuperAdmin: boolean
  roleId: string | number | null
  roleName: string
  roleSlug: string
  modules: Record<ModuleKey, AccessTier>
  grievanceActions: {
    view: boolean
    updateStatus: boolean
    reassign: boolean
    delete: boolean
  }
  grievanceScope: GrievanceScopeRules
  autoAssignNewGrievances: boolean
  sendEmailOnRoute: boolean
  sendBellOnRoute: boolean
}

const TIER_RANK: Record<AccessTier, number> = {
  none: 0,
  view: 1,
  manage: 2,
  full: 3,
}

const strArr = (v: unknown): string[] => {
  if (!Array.isArray(v)) return []
  return v.map((item) => String(item ?? '').trim()).filter(Boolean)
}

const uniqueArr = (items: string[]): string[] => [...new Set(items)]

const parseKeywords = (raw: unknown): string[] => {
  if (Array.isArray(raw)) return strArr(raw).map((k) => k.toLowerCase())
  if (typeof raw !== 'string') return []
  return raw
    .split(/[,;\n]+/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
}

function normalizeTier(raw: unknown): AccessTier {
  const s = String(raw || '').toLowerCase()
  if (s === 'full' || s === 'admin') return 'full'
  if (s === 'manage' || s === 'edit' || s === 'agent' || s === 'invite') return 'manage'
  if (s === 'view' || s === 'read') return 'view'
  return 'none'
}

const NONE_SCOPE: GrievanceScopeRules = {
  mode: 'none',
  matchMode: 'match_configured',
  orgUnitCodes: [],
  colleges: [],
  categoryGroups: [],
  categories: [],
  memberTypes: [],
  studentLevels: [],
  keywords: [],
}

const EMPTY_PERMS: EffectivePermissions = {
  isAuthenticated: false,
  isActive: false,
  isSuperAdmin: false,
  roleId: null,
  roleName: 'Guest',
  roleSlug: 'guest',
  modules: {
    grievances: 'none',
    grievanceSettings: 'none',
    duContent: 'none',
    sharedContent: 'none',
    menusAndTheme: 'none',
    support: 'none',
    usersAndRoles: 'none',
    media: 'none',
  },
  grievanceActions: {
    view: false,
    updateStatus: false,
    reassign: false,
    delete: false,
  },
  grievanceScope: NONE_SCOPE,
  autoAssignNewGrievances: false,
  sendEmailOnRoute: false,
  sendBellOnRoute: false,
}

export function resolveEffectivePermissions(user: any): EffectivePermissions {
  if (!user || (user.collection && user.collection !== 'users')) {
    return EMPTY_PERMS
  }

  const inviteStatus = String(user.inviteStatus || 'active').toLowerCase()
  const isActive = inviteStatus === 'active'
  if (!isActive) {
    return {
      ...EMPTY_PERMS,
      isAuthenticated: true,
      isActive: false,
      roleName: inviteStatus === 'suspended' ? 'Suspended' : 'Pending Invite',
    }
  }

  const assignedRoleObj =
    user.assignedRole && typeof user.assignedRole === 'object' ? user.assignedRole : null
  const legacyRole = String(user.role || '').toLowerCase()

  // Super Admin if linked Role marks isSuperAdmin, OR legacy 'admin' account with no explicit assignedRole yet
  const isSuperAdmin = Boolean(assignedRoleObj?.isSuperAdmin || (!assignedRoleObj && legacyRole === 'admin'))

  if (isSuperAdmin) {
    return {
      isAuthenticated: true,
      isActive: true,
      isSuperAdmin: true,
      roleId: assignedRoleObj?.id ?? null,
      roleName: assignedRoleObj?.name || 'Super Administrator',
      roleSlug: assignedRoleObj?.slug || 'super-admin',
      modules: {
        grievances: 'full',
        grievanceSettings: 'full',
        duContent: 'full',
        sharedContent: 'full',
        menusAndTheme: 'full',
        support: 'full',
        usersAndRoles: 'full',
        media: 'full',
      },
      grievanceActions: {
        view: true,
        updateStatus: true,
        reassign: true,
        delete: true,
      },
      grievanceScope: { ...NONE_SCOPE, mode: 'all' },
      autoAssignNewGrievances: false,
      sendEmailOnRoute: true,
      sendBellOnRoute: true,
    }
  }

  // Fallback for legacy 'editor' users without an assignedRole doc yet
  if (!assignedRoleObj) {
    const isLegacyEditor = legacyRole === 'editor'
    return {
      isAuthenticated: true,
      isActive: true,
      isSuperAdmin: false,
      roleId: typeof user.assignedRole === 'number' || typeof user.assignedRole === 'string' ? user.assignedRole : null,
      roleName: isLegacyEditor ? 'Legacy Editor' : 'Restricted User',
      roleSlug: isLegacyEditor ? 'editor' : 'restricted',
      modules: {
        grievances: 'none',
        grievanceSettings: 'none',
        duContent: isLegacyEditor ? 'manage' : 'none',
        sharedContent: isLegacyEditor ? 'manage' : 'none',
        menusAndTheme: 'none',
        support: isLegacyEditor ? 'manage' : 'none',
        usersAndRoles: 'none',
        media: isLegacyEditor ? 'manage' : 'none',
      },
      grievanceActions: { view: false, updateStatus: false, reassign: false, delete: false },
      grievanceScope: NONE_SCOPE,
      autoAssignNewGrievances: false,
      sendEmailOnRoute: false,
      sendBellOnRoute: false,
    }
  }

  const duContent = normalizeTier(assignedRoleObj.duContentAccess)
  const sharedContent = normalizeTier(assignedRoleObj.sharedContentAccess)
  const explicitMedia = normalizeTier(assignedRoleObj.mediaAccess)
  const mediaTier: AccessTier =
    explicitMedia !== 'none'
      ? explicitMedia
      : TIER_RANK[duContent] >= TIER_RANK[sharedContent]
        ? duContent
        : sharedContent

  const grievancesTier = normalizeTier(assignedRoleObj.grievancesAccess)
  const rawScopeMode = String(assignedRoleObj.grievanceScopeMode || '').toLowerCase()
  const scopeMode: GrievanceScopeMode =
    grievancesTier === 'none'
      ? 'none'
      : rawScopeMode === 'all' || rawScopeMode === 'scoped' || rawScopeMode === 'assigned_only'
        ? rawScopeMode
        : grievancesTier === 'full'
          ? 'all'
          : 'scoped'

  const matchMode: GrievanceMatchMode =
    assignedRoleObj.grievanceMatchMode === 'strict_all' ? 'strict_all' : 'match_configured'

  const userOv = user.userGrievanceOverrides && typeof user.userGrievanceOverrides === 'object'
    ? user.userGrievanceOverrides
    : {}

  const useOverrideReplace = Boolean(userOv.overrideRoleScope)
  const mergeList = (roleList: unknown, userList: unknown): string[] => {
    const r = strArr(roleList)
    const u = strArr(userList)
    if (useOverrideReplace) return u.length ? u : r
    return uniqueArr([...r, ...u])
  }

  const scope: GrievanceScopeRules = {
    mode: scopeMode,
    matchMode,
    orgUnitCodes: mergeList(assignedRoleObj.allowedOrgUnitCodes, userOv.allowedOrgUnitCodes),
    colleges: mergeList(assignedRoleObj.allowedColleges, userOv.allowedColleges),
    categoryGroups: mergeList(assignedRoleObj.allowedCategoryGroups, userOv.allowedCategoryGroups),
    categories: mergeList(assignedRoleObj.allowedCategories, userOv.allowedCategories),
    memberTypes: mergeList(assignedRoleObj.allowedMemberTypes, userOv.allowedMemberTypes),
    studentLevels: mergeList(assignedRoleObj.allowedStudentLevels, userOv.allowedStudentLevels),
    keywords: uniqueArr([
      ...parseKeywords(assignedRoleObj.subjectKeywords),
      ...parseKeywords(userOv.subjectKeywords),
    ]),
  }

  const canViewGrv = grievancesTier !== 'none' && scopeMode !== 'none'
  const canUpdateStatus =
    canViewGrv && (grievancesTier === 'manage' || grievancesTier === 'full' || Boolean(assignedRoleObj.canUpdateGrievanceStatus))
  const canReassign = canViewGrv && (grievancesTier === 'full' || Boolean(assignedRoleObj.canReassignGrievance))
  const canDeleteGrv = canViewGrv && grievancesTier === 'full' && Boolean(assignedRoleObj.canDeleteGrievance)

  return {
    isAuthenticated: true,
    isActive: true,
    isSuperAdmin: false,
    roleId: assignedRoleObj.id ?? null,
    roleName: String(assignedRoleObj.name || 'Custom Role'),
    roleSlug: String(assignedRoleObj.slug || 'custom'),
    modules: {
      grievances: grievancesTier,
      grievanceSettings: normalizeTier(assignedRoleObj.grievanceSettingsAccess),
      duContent,
      sharedContent,
      menusAndTheme: normalizeTier(assignedRoleObj.menusAndThemeAccess),
      support: normalizeTier(assignedRoleObj.supportAccess),
      usersAndRoles: normalizeTier(assignedRoleObj.usersAndRolesAccess),
      media: mediaTier,
    },
    grievanceActions: {
      view: canViewGrv,
      updateStatus: canUpdateStatus,
      reassign: canReassign,
      delete: canDeleteGrv,
    },
    grievanceScope: scope,
    autoAssignNewGrievances: Boolean(assignedRoleObj.autoAssignNewGrievances ?? true),
    sendEmailOnRoute: Boolean(assignedRoleObj.sendEmailOnRoute ?? true),
    sendBellOnRoute: Boolean(assignedRoleObj.sendBellOnRoute ?? true),
  }
}

export function hasModuleAccess(user: any, mod: ModuleKey, minTier: AccessTier = 'view'): boolean {
  const perms = resolveEffectivePermissions(user)
  if (!perms.isAuthenticated || !perms.isActive) return false
  if (perms.isSuperAdmin) return true
  return TIER_RANK[perms.modules[mod]] >= TIER_RANK[minTier]
}

export const isCollectionHidden =
  (mod: ModuleKey, minTier: AccessTier = 'view') =>
  ({ user }: { user: any }): boolean => {
    return !hasModuleAccess(user, mod, minTier)
  }

export const isGlobalHidden =
  (mod: ModuleKey, minTier: AccessTier = 'view') =>
  ({ user }: { user: any }): boolean => {
    return !hasModuleAccess(user, mod, minTier)
  }

export const canReadCollection =
  (mod: ModuleKey, publicRead = false) =>
  ({ req }: { req: any }): boolean => {
    if (publicRead) return true
    return hasModuleAccess(req?.user, mod, 'view')
  }

export const canWriteCollection =
  (mod: ModuleKey, minTier: AccessTier = 'manage') =>
  ({ req }: { req: any }): boolean => {
    return hasModuleAccess(req?.user, mod, minTier)
  }

export const canUpdateGlobal =
  (mod: ModuleKey, minTier: AccessTier = 'manage') =>
  ({ req }: { req: any }): boolean => {
    return hasModuleAccess(req?.user, mod, minTier)
  }

/**
 * Builds a Payload `Where` filter (or boolean) enforcing Departmental & Subject/Category scoping
 * on the `grievances` collection at PostgreSQL query time.
 */
export function buildGrievanceWhere(user: any, requireUpdateAction = false): boolean | Record<string, any> {
  const perms = resolveEffectivePermissions(user)
  if (!perms.isAuthenticated || !perms.isActive) return false
  if (perms.isSuperAdmin) return true
  if (!perms.grievanceActions.view) return false
  if (requireUpdateAction && !perms.grievanceActions.updateStatus) return false

  const scope = perms.grievanceScope
  if (scope.mode === 'all') return true
  if (scope.mode === 'none') return false

  const userId = user?.id
  const directAssignments: Record<string, any>[] = []
  if (userId !== undefined && userId !== null) {
    directAssignments.push({ assignedTo: { equals: userId } })
    directAssignments.push({ routedUsers: { in: [userId] } })
  }

  if (scope.mode === 'assigned_only') {
    return directAssignments.length > 0 ? { or: directAssignments } : false
  }

  // Scoped mode: user sees grievances explicitly assigned/routed to them OR matching configured scope rules
  const dimensionClauses: Record<string, any>[] = []
  if (scope.orgUnitCodes.length > 0) {
    dimensionClauses.push({ organizationUnitCode: { in: scope.orgUnitCodes } })
  }
  if (scope.colleges.length > 0) {
    dimensionClauses.push({ college: { in: scope.colleges } })
  }
  if (scope.categoryGroups.length > 0) {
    dimensionClauses.push({ categoryGroup: { in: scope.categoryGroups } })
  }
  if (scope.categories.length > 0) {
    dimensionClauses.push({ category: { in: scope.categories } })
  }
  if (scope.memberTypes.length > 0) {
    dimensionClauses.push({ memberType: { in: scope.memberTypes } })
  }
  if (scope.studentLevels.length > 0) {
    dimensionClauses.push({ studentLevel: { in: scope.studentLevels } })
  }
  if (scope.keywords.length > 0) {
    const kwOr = scope.keywords.flatMap((kw) => [
      { description: { like: kw } },
      { proposedSolution: { like: kw } },
    ])
    dimensionClauses.push({ or: kwOr })
  }

  const scopeBranches: Record<string, any>[] = [...directAssignments]
  if (dimensionClauses.length > 0) {
    scopeBranches.push(
      scope.matchMode === 'strict_all' ? { and: dimensionClauses } : { or: dimensionClauses },
    )
  }

  return scopeBranches.length > 0 ? { or: scopeBranches } : false
}

export function canAccessAdminPanel({ req }: { req: any }): boolean {
  const perms = resolveEffectivePermissions(req?.user)
  if (!perms.isAuthenticated || !perms.isActive) return false
  if (perms.isSuperAdmin) return true
  return Object.values(perms.modules).some((t) => t !== 'none') || Boolean(req?.user?.id)
}

export function buildNotificationReadWhere(user: any): boolean | Record<string, any> {
  const perms = resolveEffectivePermissions(user)
  if (!perms.isAuthenticated || !perms.isActive) return false
  if (perms.isSuperAdmin) return true

  const clauses: Record<string, any>[] = []
  if (user?.id !== undefined && user?.id !== null) {
    clauses.push({ recipient: { equals: user.id } })
  }
  if (hasModuleAccess(user, 'support', 'view')) {
    clauses.push({
      and: [
        { type: { not_equals: 'grievance' } },
        { recipient: { exists: false } },
      ],
    })
  }
  if (clauses.length === 0) return false
  return clauses.length === 1 ? clauses[0] : { or: clauses }
}

/**
 * Evaluates whether a submitted grievance matches a Role/User's auto-routing scope.
 * Returns a match score (> 0 if matched) and concise reason strings for audit logs.
 */
export function evaluateGrievanceScopeMatch(
  submission: {
    organizationUnitCode?: string
    organizationUnitName?: string
    college?: string
    categoryGroup?: string
    category?: string
    memberType?: string
    studentLevel?: string
    description?: string
    proposedSolution?: string
  },
  scope: GrievanceScopeRules,
): { matched: boolean; score: number; reasons: string[] } {
  if (scope.mode !== 'scoped') {
    return { matched: false, score: 0, reasons: [] }
  }

  const reasons: string[] = []
  let matchedCount = 0
  let activeDimensions = 0
  let score = 0

  const ouCode = String(submission.organizationUnitCode || '').trim()
  const ouName = String(submission.organizationUnitName || '').trim().toLowerCase()
  const college = String(submission.college || '').trim().toLowerCase()
  const catGrp = String(submission.categoryGroup || '').trim()
  const cat = String(submission.category || '').trim()
  const mt = String(submission.memberType || '').trim()
  const lvl = String(submission.studentLevel || '').trim()
  const fullText = `${submission.description || ''} ${submission.proposedSolution || ''}`.toLowerCase()

  if (scope.orgUnitCodes.length > 0) {
    activeDimensions++
    const normTargets = scope.orgUnitCodes.map((c) => c.toLowerCase())
    if ((ouCode && scope.orgUnitCodes.includes(ouCode)) || (ouName && normTargets.includes(ouName))) {
      matchedCount++
      score += 4
      reasons.push(`Department/Unit: ${submission.organizationUnitName || ouCode}`)
    }
  }

  if (scope.colleges.length > 0) {
    activeDimensions++
    const normColleges = scope.colleges.map((c) => c.toLowerCase())
    if (college && normColleges.includes(college)) {
      matchedCount++
      score += 3
      reasons.push(`College: ${submission.college}`)
    }
  }

  if (scope.categories.length > 0) {
    activeDimensions++
    if (cat && scope.categories.includes(cat)) {
      matchedCount++
      score += 4
      reasons.push(`Category code: ${cat}`)
    }
  }

  if (scope.categoryGroups.length > 0) {
    activeDimensions++
    if (catGrp && scope.categoryGroups.includes(catGrp)) {
      matchedCount++
      score += 2
      reasons.push(`Category group: ${catGrp}`)
    }
  }

  if (scope.memberTypes.length > 0) {
    activeDimensions++
    if (mt && scope.memberTypes.includes(mt)) {
      matchedCount++
      score += 1
      reasons.push(`Member type: ${mt}`)
    }
  }

  if (scope.studentLevels.length > 0) {
    activeDimensions++
    if (lvl && scope.studentLevels.includes(lvl)) {
      matchedCount++
      score += 1
      reasons.push(`Academic level: ${lvl}`)
    }
  }

  if (scope.keywords.length > 0) {
    activeDimensions++
    const hit = scope.keywords.find((kw) => kw && fullText.includes(kw))
    if (hit) {
      matchedCount++
      score += 3
      reasons.push(`Keyword: "${hit}"`)
    }
  }

  if (activeDimensions === 0) {
    return { matched: false, score: 0, reasons: [] }
  }

  const matched =
    scope.matchMode === 'strict_all'
      ? matchedCount === activeDimensions
      : matchedCount > 0

  return { matched, score: matched ? score : 0, reasons: matched ? reasons : [] }
}
