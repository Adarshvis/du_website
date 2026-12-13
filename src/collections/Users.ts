import { APIError, type CollectionConfig, type FieldAccess } from 'payload'
import crypto from 'node:crypto'
import {
  canAccessAdminPanel,
  canWriteCollection,
  hasModuleAccess,
  isCollectionHidden,
  resolveEffectivePermissions,
} from '../lib/rbac'

const isUserManagerField: FieldAccess = ({ req }) =>
  hasModuleAccess(req.user, 'usersAndRoles', 'manage')

const SCOPE_PICKER = (scopeKind: string) => ({
  components: {
    Field: '/components/admin/GrievanceScopePicker#GrievanceScopePicker',
  },
  custom: { scopeKind },
})

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    group: 'Access & Roles',
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'assignedRole', 'departmentLabel', 'inviteStatus', 'twoFactorEnabled'],
    hidden: isCollectionHidden('usersAndRoles', 'view'),
    components: {
      beforeList: ['/components/admin/UserInvitePanel#UsersInviteBanner'],
    },
  },
  auth: {
    depth: 1,
  },
  access: {
    admin: canAccessAdminPanel,
    read: ({ req }) => {
      if (!req.user) return false
      if (hasModuleAccess(req.user, 'usersAndRoles', 'view')) return true
      return { id: { equals: req.user.id } }
    },
    create: canWriteCollection('usersAndRoles', 'manage'),
    update: ({ req }) => {
      if (!req.user) return false
      if (hasModuleAccess(req.user, 'usersAndRoles', 'manage')) return true
      // Officers can update their own profile/credentials (/du-admin/account) while privileged fields stay locked
      return { id: { equals: req.user.id } }
    },
    delete: ({ req, id }) => {
      if (!req.user) return false
      if (id !== undefined && String(id) === String(req.user.id)) return false
      return hasModuleAccess(req.user, 'usersAndRoles', 'full')
    },
  },
  hooks: {
    beforeValidate: [
      ({ data, operation }) => {
        if (!data || operation !== 'create') return data
        // When an admin creates an invited officer without setting a password, generate a random placeholder password
        if ((data.sendInviteOnCreate || data.inviteStatus === 'pending') && !data.password) {
          data.password = `Inv#${crypto.randomBytes(24).toString('hex')}!9`
          data.inviteStatus = 'pending'
        }
        return data
      },
    ],
    afterRead: [
      async ({ doc, req }) => {
        if (!doc || !doc.assignedRole || typeof doc.assignedRole === 'object' || req.context?.skipRolePopulate) {
          return doc
        }
        try {
          // Do not pass outer `req` so `createLocalReq` never mutates/clones caller's `req.context`
          const roleDoc = await req.payload.findByID({
            collection: 'admin-roles' as any,
            id: doc.assignedRole,
            depth: 0,
            overrideAccess: true,
          })
          if (roleDoc) doc.assignedRole = roleDoc
        } catch {
          // Ignore deleted or missing role relation
        }
        return doc
      },
    ],
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== 'create' || req.context?.skipAutoInvite) return
        if (!doc?.sendInviteOnCreate) return
        try {
          const { issueAndSendUserInvite } = await import('../lib/adminInvites')
          await issueAndSendUserInvite({ payload: req.payload, userId: doc.id, req })
        } catch (err) {
          req.payload.logger.warn({ err, msg: '[users] Auto-invite send failed after user creation' })
        }
      },
    ],
    beforeLogin: [
      async ({ context, req, user }) => {
        const callerCtx = context || req.context
        // Hydrate role before evaluating active status if needed (without mutating outer req.context)
        let hydratedUser = user as Record<string, any>
        if (hydratedUser?.assignedRole && typeof hydratedUser.assignedRole !== 'object') {
          try {
            hydratedUser = {
              ...hydratedUser,
              assignedRole: await req.payload.findByID({
                collection: 'admin-roles' as any,
                id: hydratedUser.assignedRole,
                depth: 0,
                overrideAccess: true,
              }),
            }
          } catch {
            // ignore
          }
        }

        if (hydratedUser?.inviteStatus === 'suspended') {
          throw new APIError('This account has been suspended by an administrator.', 403)
        }
        if (hydratedUser?.inviteStatus === 'pending') {
          throw new APIError(
            'Your invitation has not been accepted yet. Please open the invite link sent to your email to create your password.',
            403,
          )
        }

        const perms = resolveEffectivePermissions(hydratedUser)
        if (!perms.isActive) {
          throw new APIError('You do not have permission to access the admin panel.', 403)
        }

        if (callerCtx?.admin2faVerified === true || req.context?.admin2faVerified === true) {
          return user
        }
        if (callerCtx?.admin2faCredentialCheck === true || req.context?.admin2faCredentialCheck === true) {
          // Checked by /api/admin-2fa/login after verifying password and lockout state,
          // aborting before loginOperation writes any session cookie or JWT.
          if (callerCtx) callerCtx.admin2faVerifiedUser = hydratedUser
          if (req.context && req.context !== callerCtx) req.context.admin2faVerifiedUser = hydratedUser
          throw new APIError('TWO_FACTOR_CREDENTIAL_CHECK_PASSED', 200)
        }
        if (user?.twoFactorEnabled !== false) {
          throw new APIError(
            'Two-step verification is required for admin accounts. Please sign in at /du-admin/login.',
            403,
          )
        }
        return user
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Full Name',
    },
    {
      name: 'phone',
      type: 'text',
      label: 'Phone Number (SMS OTP)',
      admin: {
        placeholder: '+919876543210',
        description:
          'Mobile number with country code used to receive two-step verification OTPs via SMS when chosen on login.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'assignedRole',
          type: 'relationship',
          relationTo: 'admin-roles' as any,
          label: 'Assigned Permission Role',
          access: {
            create: isUserManagerField,
            update: isUserManagerField,
          },
          admin: {
            width: '50%',
            description:
              'Controls which CMS sections this user sees and which departments/topics of Student Grievances they handle.',
          },
        },
        {
          name: 'departmentLabel',
          type: 'text',
          label: 'Department / Cell Designation',
          access: {
            create: isUserManagerField,
            update: isUserManagerField,
          },
          admin: {
            width: '50%',
            placeholder: 'e.g. Examination Branch / Dept. of Physics',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'role',
          type: 'select',
          defaultValue: 'editor',
          label: 'Legacy Role (Fallback)',
          access: {
            create: isUserManagerField,
            update: isUserManagerField,
          },
          admin: {
            width: '50%',
            description: 'Use Assigned Permission Role above for granular control.',
          },
          options: [
            { label: 'Admin (Super Admin Fallback)', value: 'admin' },
            { label: 'Officer / Editor', value: 'editor' },
          ],
          required: true,
        },
        {
          name: 'inviteStatus',
          type: 'select',
          defaultValue: 'active',
          label: 'Account Status',
          access: {
            create: isUserManagerField,
            update: isUserManagerField,
          },
          admin: { width: '50%' },
          options: [
            { label: 'Active', value: 'active' },
            { label: 'Pending Invite Acceptance', value: 'pending' },
            { label: 'Suspended', value: 'suspended' },
          ],
        },
      ],
    },
    {
      name: 'sendInviteOnCreate',
      type: 'checkbox',
      defaultValue: false,
      label: 'Send Invitation Email on Create (generate temporary password automatically)',
      access: {
        create: isUserManagerField,
        update: isUserManagerField,
      },
      admin: {
        description:
          'When checked while creating a user, sends an onboarding link so the officer sets their own login password.',
      },
    },
    {
      name: 'inviteActionUi',
      type: 'ui',
      admin: {
        condition: (data) => Boolean(data?.id),
        components: {
          Field: '/components/admin/UserInvitePanel#UserInviteFieldPanel',
        },
      },
    },
    {
      name: 'userGrievanceOverrides',
      type: 'group',
      label: 'User-Specific Grievance Department / Topic Overrides',
      access: {
        create: isUserManagerField,
        update: isUserManagerField,
      },
      admin: {
        description:
          'Optional: narrow or extend the Departments, Colleges, or Grievance Categories accessible to this specific officer.',
      },
      fields: [
        {
          name: 'overrideRoleScope',
          type: 'checkbox',
          defaultValue: false,
          label: 'Replace Role Scope Instead of Merging (use ONLY selections below when checked)',
        },
        {
          name: 'allowedOrgUnitCodes',
          type: 'json',
          label: 'Extra / Specific Departments (Organization Units)',
          admin: SCOPE_PICKER('organizationUnits'),
        },
        {
          name: 'allowedCategoryGroups',
          type: 'json',
          label: 'Extra / Specific Category Groups',
          admin: SCOPE_PICKER('categoryGroups'),
        },
        {
          name: 'allowedCategories',
          type: 'json',
          label: 'Extra / Specific Grievance Categories',
          admin: SCOPE_PICKER('categories'),
        },
        {
          name: 'allowedColleges',
          type: 'json',
          label: 'Extra / Specific Colleges',
          admin: SCOPE_PICKER('colleges'),
        },
        {
          name: 'subjectKeywords',
          type: 'text',
          label: 'Extra Issue Subject Keywords (comma-separated)',
        },
      ],
    },
    {
      name: 'twoFactorEnabled',
      type: 'checkbox',
      defaultValue: true,
      label: 'Require 2-Step Verification (OTP)',
      access: {
        create: isUserManagerField,
        update: isUserManagerField,
      },
      admin: {
        position: 'sidebar',
        description: 'Requires a 6-digit verification code via Email or Phone after password login.',
      },
    },
    {
      name: 'inviteSentAt',
      type: 'date',
      label: 'Last Invite Sent',
      access: { create: () => false, update: () => false },
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'inviteExpiresAt',
      type: 'date',
      access: { create: () => false, read: isUserManagerField, update: () => false },
      admin: { hidden: true },
    },
    {
      name: 'inviteTokenHash',
      type: 'text',
      access: { create: () => false, read: () => false, update: () => false },
      admin: { hidden: true },
    },
    {
      name: 'twoFactorCodeHash',
      type: 'text',
      access: { create: () => false, read: () => false, update: () => false },
      admin: { hidden: true },
    },
    {
      name: 'twoFactorExpiresAt',
      type: 'date',
      access: { create: () => false, read: () => false, update: () => false },
      admin: { hidden: true },
    },
    {
      name: 'twoFactorChannel',
      type: 'text',
      access: { create: () => false, read: () => false, update: () => false },
      admin: { hidden: true },
    },
    {
      name: 'twoFactorAttempts',
      type: 'number',
      defaultValue: 0,
      access: { create: () => false, read: () => false, update: () => false },
      admin: { hidden: true },
    },
    {
      name: 'twoFactorChallengeId',
      type: 'text',
      access: { create: () => false, read: () => false, update: () => false },
      admin: { hidden: true },
    },
  ],
}
