import type { CollectionConfig } from 'payload'
import { canReadCollection, canWriteCollection, hasModuleAccess, isCollectionHidden } from '../lib/rbac'

const SCOPE_PICKER = (scopeKind: string) => ({
  components: {
    Field: '/components/admin/GrievanceScopePicker#GrievanceScopePicker',
  },
  custom: { scopeKind },
})

export const AdminRoles: CollectionConfig = {
  slug: 'admin-roles',
  labels: {
    singular: 'Admin Role',
    plural: 'Admin Roles',
  },
  admin: {
    group: 'Access & Roles',
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'isSuperAdmin', 'grievancesAccess', 'grievanceScopeMode'],
    hidden: isCollectionHidden('usersAndRoles', 'view'),
    description:
      'Define admin roles, module permissions, and departmental / issue-subject grievance scopes & automatic routing rules.',
  },
  access: {
    // Allow authenticated officers to read ONLY their own assigned role doc so /api/users/me & permissions resolve cleanly
    read: ({ req }) => {
      if (!req.user) return false
      if (hasModuleAccess(req.user, 'usersAndRoles', 'view')) return true
      const roleRef = (req.user as any).assignedRole
      const roleId = roleRef && typeof roleRef === 'object' ? roleRef.id : roleRef
      if (roleId !== undefined && roleId !== null) {
        return { id: { equals: roleId } }
      }
      return false
    },
    create: canWriteCollection('usersAndRoles', 'manage'),
    update: canWriteCollection('usersAndRoles', 'manage'),
    delete: canWriteCollection('usersAndRoles', 'full'),
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, label: 'Role Name', admin: { width: '40%' } },
        {
          name: 'slug',
          type: 'text',
          required: true,
          unique: true,
          label: 'Role Slug',
          admin: { width: '35%', placeholder: 'e.g. exam-grievance-officer' },
        },
        {
          name: 'isSuperAdmin',
          type: 'checkbox',
          defaultValue: false,
          label: 'Super Administrator (Unrestricted Access)',
          admin: { width: '25%' },
        },
      ],
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Role Description',
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Module & Admin Permissions',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'grievancesAccess',
                  type: 'select',
                  label: 'Student Grievances Access',
                  defaultValue: 'view',
                  required: true,
                  admin: { width: '34%' },
                  options: [
                    { label: 'No Access (Hidden)', value: 'none' },
                    { label: 'View Scoped Grievances Only', value: 'view' },
                    { label: 'View & Update Status/Remarks', value: 'manage' },
                    { label: 'Full Control (View, Edit, Reassign, Delete)', value: 'full' },
                  ],
                },
                {
                  name: 'grievanceSettingsAccess',
                  type: 'select',
                  label: 'Grievance Form & Portal Settings',
                  defaultValue: 'none',
                  required: true,
                  admin: { width: '33%' },
                  options: [
                    { label: 'No Access (Hidden)', value: 'none' },
                    { label: 'View Only', value: 'view' },
                    { label: 'Edit Form Fields & Options', value: 'manage' },
                  ],
                },
                {
                  name: 'usersAndRolesAccess',
                  type: 'select',
                  label: 'Users, Invites & Roles Access',
                  defaultValue: 'none',
                  required: true,
                  admin: { width: '33%' },
                  options: [
                    { label: 'No Access (Hidden)', value: 'none' },
                    { label: 'View Users & Roles', value: 'view' },
                    { label: 'Invite Officers & Edit Roles', value: 'manage' },
                    { label: 'Full Admin (Including Delete)', value: 'full' },
                  ],
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'duContentAccess',
                  type: 'select',
                  label: 'Template 5 Pages, Notices & DU Media',
                  defaultValue: 'none',
                  required: true,
                  admin: { width: '25%' },
                  options: [
                    { label: 'No Access (Hidden)', value: 'none' },
                    { label: 'View Only', value: 'view' },
                    { label: 'Create & Edit', value: 'manage' },
                    { label: 'Full Control', value: 'full' },
                  ],
                },
                {
                  name: 'sharedContentAccess',
                  type: 'select',
                  label: 'Templates 1–4 Pages, News & Events',
                  defaultValue: 'none',
                  required: true,
                  admin: { width: '25%' },
                  options: [
                    { label: 'No Access (Hidden)', value: 'none' },
                    { label: 'View Only', value: 'view' },
                    { label: 'Create & Edit', value: 'manage' },
                    { label: 'Full Control', value: 'full' },
                  ],
                },
                {
                  name: 'menusAndThemeAccess',
                  type: 'select',
                  label: 'Menus, Footers, Themes & Site Settings',
                  defaultValue: 'none',
                  required: true,
                  admin: { width: '25%' },
                  options: [
                    { label: 'No Access (Hidden)', value: 'none' },
                    { label: 'View Only', value: 'view' },
                    { label: 'Edit Settings', value: 'manage' },
                  ],
                },
                {
                  name: 'supportAccess',
                  type: 'select',
                  label: 'Helpdesk / Support Tickets & Views',
                  defaultValue: 'none',
                  required: true,
                  admin: { width: '25%' },
                  options: [
                    { label: 'No Access (Hidden)', value: 'none' },
                    { label: 'View Only', value: 'view' },
                    { label: 'Support Agent (Tickets & Inbox)', value: 'manage' },
                    { label: 'Support Admin (SLA, Rules, Logs)', value: 'full' },
                  ],
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'mediaAccess',
                  type: 'select',
                  label: 'Media Uploads Access',
                  defaultValue: 'none',
                  admin: { width: '25%', description: 'Defaults to Content access if set.' },
                  options: [
                    { label: 'No Access (Hidden)', value: 'none' },
                    { label: 'View Media', value: 'view' },
                    { label: 'Upload & Edit', value: 'manage' },
                    { label: 'Full Control', value: 'full' },
                  ],
                },
                {
                  name: 'canUpdateGrievanceStatus',
                  type: 'checkbox',
                  label: 'Allow Updating Grievance Status & Notes',
                  defaultValue: true,
                  admin: { width: '25%' },
                },
                {
                  name: 'canReassignGrievance',
                  type: 'checkbox',
                  label: 'Allow Reassigning Grievances',
                  defaultValue: false,
                  admin: { width: '25%' },
                },
                {
                  name: 'canDeleteGrievance',
                  type: 'checkbox',
                  label: 'Allow Deleting Grievances (Full Tier)',
                  defaultValue: false,
                  admin: { width: '25%' },
                },
              ],
            },
          ],
        },
        {
          label: 'Department & Grievance Routing Scope',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'grievanceScopeMode',
                  type: 'select',
                  label: 'Which Grievances This Role Can Access',
                  defaultValue: 'scoped',
                  required: true,
                  admin: { width: '50%' },
                  options: [
                    { label: 'None (Cannot view any grievance)', value: 'none' },
                    { label: 'Assigned to User Only', value: 'assigned_only' },
                    { label: 'Department / Category / Subject Scoped (+ Assigned)', value: 'scoped' },
                    { label: 'All Grievances (Unscoped)', value: 'all' },
                  ],
                },
                {
                  name: 'grievanceMatchMode',
                  type: 'select',
                  label: 'Scope Filter Logic',
                  defaultValue: 'match_configured',
                  admin: {
                    width: '50%',
                    description:
                      'OR mode grants access if ANY selected Department, College, Category, or Keyword matches. AND mode requires ALL populated filters to match.',
                  },
                  options: [
                    { label: 'Match ANY selected filter (OR — Recommended)', value: 'match_configured' },
                    { label: 'Require ALL populated filters (AND — Strict)', value: 'strict_all' },
                  ],
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'autoAssignNewGrievances',
                  type: 'checkbox',
                  defaultValue: true,
                  label: 'Auto-Route New Matching Grievances to Holders of This Role',
                  admin: { width: '34%' },
                },
                {
                  name: 'sendEmailOnRoute',
                  type: 'checkbox',
                  defaultValue: true,
                  label: 'Email Officer When Grievance Matches',
                  admin: { width: '33%' },
                },
                {
                  name: 'sendBellOnRoute',
                  type: 'checkbox',
                  defaultValue: true,
                  label: 'Create Notification Bell Alert',
                  admin: { width: '33%' },
                },
              ],
            },
            {
              name: 'allowedOrgUnitCodes',
              type: 'json',
              label: 'Permitted Departments / Organization Units',
              admin: SCOPE_PICKER('organizationUnits'),
            },
            {
              name: 'allowedCategoryGroups',
              type: 'json',
              label: 'Permitted Grievance Category Groups',
              admin: SCOPE_PICKER('categoryGroups'),
            },
            {
              name: 'allowedCategories',
              type: 'json',
              label: 'Permitted Specific Grievance Categories (Issue Topics)',
              admin: SCOPE_PICKER('categories'),
            },
            {
              name: 'allowedColleges',
              type: 'json',
              label: 'Permitted Colleges / Institutions',
              admin: SCOPE_PICKER('colleges'),
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'allowedMemberTypes',
                  type: 'json',
                  label: 'Member Types (optional filter)',
                  admin: { width: '50%', ...SCOPE_PICKER('memberTypes') },
                },
                {
                  name: 'allowedStudentLevels',
                  type: 'json',
                  label: 'Academic Levels (optional filter)',
                  admin: { width: '50%', ...SCOPE_PICKER('studentLevels') },
                },
              ],
            },
            {
              name: 'subjectKeywords',
              type: 'text',
              label: 'Issue Subject Keywords (optional comma-separated)',
              admin: {
                placeholder: 'e.g. marksheet, revaluation, scholarship, hostel',
                description:
                  'Matches grievances whose Description or Proposed Solution mentions any listed keyword.',
              },
            },
          ],
        },
      ],
    },
  ],
  timestamps: true,
}
