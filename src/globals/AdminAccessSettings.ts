import type { GlobalConfig } from 'payload'
import { canReadCollection, canUpdateGlobal, isGlobalHidden } from '../lib/rbac'

export const DEFAULT_INVITE_EMAIL_SUBJECT =
  'You are invited to University of Delhi Grievance & CMS Portal ({{role}})'
export const DEFAULT_INVITE_EMAIL_HEADING =
  'Staff & Nodal Officer Invitation — University of Delhi'
export const DEFAULT_INVITE_EMAIL_INTRO =
  'Hello {{name}},\n\nYou have been invited as "{{role}}" on the University of Delhi Portal. Your access permissions and department/topic assignments ({{scopeSummary}}) have been configured by the administrator.\n\nClick the button below within {{expiryHours}} hours to create your password and activate your account.'

export const DEFAULT_ROUTING_EMAIL_SUBJECT =
  'New Grievance Assigned ({{ref}}) — {{category}} | {{unit}}'
export const DEFAULT_ROUTING_EMAIL_HEADING =
  'Departmental Grievance Assignment Notification'
export const DEFAULT_ROUTING_EMAIL_INTRO =
  'Hello {{officerName}},\n\nA new grievance matching your assigned department/topic scope has been submitted and routed to your desk for review.'

export const AdminAccessSettings: GlobalConfig = {
  slug: 'admin-access-settings',
  label: 'Invite & Routing Settings',
  admin: {
    group: 'Access & Roles',
    hidden: isGlobalHidden('usersAndRoles', 'view'),
    description:
      'Configure officer email invite templates, invite link expiration, and automated departmental grievance routing email alerts.',
  },
  access: {
    read: canReadCollection('usersAndRoles'),
    update: canUpdateGlobal('usersAndRoles', 'manage'),
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Officer Invite Email',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'inviteExpiryHours',
                  type: 'number',
                  label: 'Invite Link Expiry (hours)',
                  defaultValue: 72,
                  required: true,
                  admin: { width: '35%' },
                },
                {
                  name: 'inviteButtonLabel',
                  type: 'text',
                  label: 'CTA Button Label',
                  defaultValue: 'Accept Invite & Set Credentials',
                  admin: { width: '65%' },
                },
              ],
            },
            {
              name: 'inviteEmailSubject',
              type: 'text',
              label: 'Invite Email Subject',
              defaultValue: DEFAULT_INVITE_EMAIL_SUBJECT,
              required: true,
              admin: {
                description:
                  'Supports placeholders: {{name}}, {{email}}, {{role}}, {{scopeSummary}}, {{expiryHours}}',
              },
            },
            {
              name: 'inviteEmailHeading',
              type: 'text',
              label: 'Invite Email Heading',
              defaultValue: DEFAULT_INVITE_EMAIL_HEADING,
            },
            {
              name: 'inviteEmailIntro',
              type: 'textarea',
              label: 'Invite Email Body',
              defaultValue: DEFAULT_INVITE_EMAIL_INTRO,
              admin: {
                description:
                  'Supports placeholders: {{name}}, {{email}}, {{role}}, {{scopeSummary}}, {{expiryHours}}, {{inviteUrl}}',
              },
            },
            {
              name: 'inviteEmailFooter',
              type: 'textarea',
              label: 'Invite Email Footer Note',
              defaultValue:
                'If you did not expect this invitation, please contact the University of Delhi CMS Administrator.',
            },
          ],
        },
        {
          label: 'Grievance Auto-Routing Alerts',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'sendOfficerRoutingEmails',
                  type: 'checkbox',
                  defaultValue: true,
                  label: 'Email Matched Officer(s) Automatically on Grievance Submit',
                  admin: { width: '50%' },
                },
                {
                  name: 'alwaysNotifySuperAdmins',
                  type: 'checkbox',
                  defaultValue: true,
                  label: 'Also Send Copy to Active Super Administrators',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'extraAdminCopyEmails',
              type: 'text',
              label: 'Additional Admin Copy Emails (comma-sep)',
              admin: {
                placeholder: 'nodal.grievance@du.ac.in, registrar.desk@du.ac.in',
                description:
                  'Combined with Admin Alert Emails from Template 5: Grievance Portal whenever a grievance is submitted.',
              },
            },
            {
              name: 'officerEmailSubject',
              type: 'text',
              label: 'Officer Routing Email Subject',
              defaultValue: DEFAULT_ROUTING_EMAIL_SUBJECT,
              admin: {
                description:
                  'Supports placeholders: {{ref}}, {{category}}, {{unit}}, {{college}}, {{applicantName}}, {{officerName}}',
              },
            },
            {
              name: 'officerEmailHeading',
              type: 'text',
              label: 'Officer Routing Email Heading',
              defaultValue: DEFAULT_ROUTING_EMAIL_HEADING,
            },
            {
              name: 'officerEmailIntro',
              type: 'textarea',
              label: 'Officer Routing Email Body',
              defaultValue: DEFAULT_ROUTING_EMAIL_INTRO,
            },
          ],
        },
      ],
    },
  ],
}
