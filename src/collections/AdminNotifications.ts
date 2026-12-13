import type { CollectionConfig } from 'payload'

/**
 * Admin notifications written by @consilioweb/payload-support hooks (new tickets, client replies,
 * negative feedback) so support alerts appear in Payload instead of failing silently.
 */
export const AdminNotifications: CollectionConfig = {
  slug: 'admin-notifications',
  labels: {
    singular: 'Admin Notification',
    plural: 'Admin Notifications',
  },
  admin: {
    group: 'Support',
    useAsTitle: 'title',
    defaultColumns: ['title', 'type', 'read', 'createdAt'],
  },
  access: {
    read: ({ req }) => req.user?.collection === 'users',
    create: ({ req }) => req.user?.collection === 'users',
    update: ({ req }) => req.user?.collection === 'users',
    delete: ({ req }) => req.user?.collection === 'users',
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
