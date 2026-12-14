import type { CollectionConfig } from 'payload'
import { buildNotificationReadWhere, hasModuleAccess, resolveEffectivePermissions } from '../lib/rbac'

/**
 * Admin notifications written by Grievance auto-routing and @consilioweb/payload-support hooks.
 */
export const AdminNotifications: CollectionConfig = {
  slug: 'admin-notifications',
  labels: {
    singular: 'Admin Notification',
    plural: 'Admin Notifications',
  },
  admin: {
    group: 'Access & Roles',
    useAsTitle: 'title',
    defaultColumns: ['title', 'type', 'read', 'createdAt'],
    hidden: ({ user }) =>
      !hasModuleAccess(user, 'grievances', 'view') && !hasModuleAccess(user, 'support', 'view'),
  },
  access: {
    read: ({ req }) => buildNotificationReadWhere(req.user),
    create: ({ req }) => resolveEffectivePermissions(req.user).isSuperAdmin,
    update: ({ req }) => buildNotificationReadWhere(req.user),
    delete: ({ req }) => resolveEffectivePermissions(req.user).isSuperAdmin,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'message',
      type: 'textarea',
    },
    {
      name: 'type',
      type: 'select',
      defaultValue: 'info',
      options: [
        { label: 'Info', value: 'info' },
        { label: 'New Ticket', value: 'new_ticket' },
        { label: 'Client Message', value: 'client_message' },
        { label: 'Quote Request', value: 'quote_request' },
        { label: 'Urgent Ticket', value: 'urgent_ticket' },
        { label: 'Post Published', value: 'post_published' },
        { label: 'Satisfaction', value: 'satisfaction' },
        { label: 'SLA Alert', value: 'sla_alert' },
        { label: 'Student Grievance', value: 'grievance' },
      ],
    },
    {
      name: 'link',
      type: 'text',
    },
    {
      name: 'recipient',
      type: 'relationship',
      relationTo: 'users',
    },
    {
      name: 'read',
      type: 'checkbox',
      defaultValue: false,
      index: true,
    },
  ],
  timestamps: true,
}
