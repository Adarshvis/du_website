import type { CollectionConfig, FieldAccess } from 'payload'
import { sendSmtpMail } from '../lib/adminMessaging'
import {
  buildGrievanceWhere,
  hasModuleAccess,
  isCollectionHidden,
  resolveEffectivePermissions,
} from '../lib/rbac'

const canReassignField: FieldAccess = ({ req }) =>
  resolveEffectivePermissions(req.user).grievanceActions.reassign

const STATUS_LABELS: Record<string, string> = {
  submitted: 'Submitted',
  under_review: 'Under Review',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  rejected: 'Rejected',
  closed: 'Closed',
}

export const Grievances: CollectionConfig = {
  slug: 'grievances',
  labels: {
    singular: 'Grievance Submission',
    plural: 'Grievance Submissions',
  },
  admin: {
    group: 'Template 5',
    useAsTitle: 'referenceNumber',
    defaultColumns: [
      'referenceNumber',
      'applicantName',
      'memberTypeLabel',
      'categoryLabel',
      'status',
      'createdAt',
    ],
    description:
      'Student, faculty, non-teaching employee, and guest grievances submitted through Template 5 Student Grievance Redressal.',
    hidden: isCollectionHidden('grievances', 'view'),
  },
  access: {
    read: ({ req }) => buildGrievanceWhere(req.user, false),
    create: ({ req }) => hasModuleAccess(req.user, 'grievances', 'full'),
    update: ({ req }) => buildGrievanceWhere(req.user, true),
    delete: ({ req }) => resolveEffectivePermissions(req.user).grievanceActions.delete,
  },
  hooks: {
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        if (operation !== 'update' || !previousDoc || req.context?.skipGrievanceStatusEmail) return
        const statusChanged = previousDoc.status !== doc.status
        const notesChanged = (previousDoc.resolutionNotes || '') !== (doc.resolutionNotes || '')
        if (!statusChanged && !notesChanged) return
        if (!doc.email) return

        try {
          const settings = (await req.payload.findGlobal({
            slug: 'du-grievance-settings' as any,
            depth: 0,
            req,
            overrideAccess: true,
          })) as Record<string, any> | null
          if (settings?.notifications?.sendStatusUpdateEmail === false) return

          const statusText = STATUS_LABELS[String(doc.status || 'submitted')] || String(doc.status || 'Updated')
          const ref = String(doc.referenceNumber || '')
          const esc = (s: string) =>
            s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
          const notesBlock = doc.resolutionNotes
            ? `<p><strong>Official Remarks / Resolution Notes:</strong><br/>${esc(String(doc.resolutionNotes)).replace(/\n/g, '<br/>')}</p>`
            : ''

          await sendSmtpMail({
            payload: req.payload,
            allowUnconfiguredConsoleFallback: true,
            message: {
              to: String(doc.email),
              subject: `Grievance Status Update (${ref}) — ${statusText}`,
              html: `
                <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e3dce8;border-radius:10px;">
                  <h2 style="margin:0 0 12px;color:#51216a;">University of Delhi — Grievance Status Update</h2>
                  <p>Dear ${esc(String(doc.applicantName || 'Applicant'))},</p>
                  <p>There is an update on your grievance <strong>${esc(ref)}</strong>.</p>
                  <p><strong>Current Status:</strong> ${esc(statusText)}</p>
                  ${notesBlock}
                  <p style="color:#655e6d;font-size:13px;">You can also track your grievance online on the Student Grievance Redressal page.</p>
                </div>
              `,
              text: `Dear ${doc.applicantName || 'Applicant'},\n\nGrievance Reference: ${ref}\nCurrent Status: ${statusText}\n${doc.resolutionNotes ? `\nRemarks:\n${doc.resolutionNotes}\n` : ''}\nUniversity of Delhi — Grievance Redressal Portal`,
            },
          })
        } catch (err) {
          req.payload.logger.warn({ err, msg: '[grievances] Could not send status update email' })
        }
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'referenceNumber',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          label: 'Reference Number',
          admin: { width: '40%', readOnly: true },
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'submitted',
          index: true,
          label: 'Status',
          admin: { width: '30%' },
          options: [
            { label: 'Submitted', value: 'submitted' },
            { label: 'Under Review', value: 'under_review' },
            { label: 'In Progress', value: 'in_progress' },
            { label: 'Resolved', value: 'resolved' },
            { label: 'Rejected', value: 'rejected' },
            { label: 'Closed', value: 'closed' },
          ],
        },
        {
          name: 'assignedTo',
          type: 'relationship',
          relationTo: 'users',
          label: 'Primary Assigned Nodal Officer',
          access: {
            update: canReassignField,
          },
          admin: { width: '30%' },
        },
      ],
    },
    {
      name: 'routedUsers',
      type: 'relationship',
      relationTo: 'users',
      hasMany: true,
      label: 'All Auto-Routed / Participating Officers',
      access: {
        update: canReassignField,
      },
      admin: {
        description:
          'Officers matched automatically by Department / Category rules or added manually for cross-desk visibility.',
      },
    },
    {
      name: 'resolutionNotes',
      type: 'textarea',
      label: 'Resolution Remarks (visible on public status tracker)',
    },
    {
      type: 'collapsible',
      label: 'Applicant & Academic Details',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'memberType', type: 'text', label: 'Member Type Code', admin: { width: '25%' } },
            { name: 'memberTypeLabel', type: 'text', label: 'Member Type', admin: { width: '25%' } },
            { name: 'memberId', type: 'text', label: 'Enrollment / Employee ID', admin: { width: '25%' } },
            { name: 'rollNo', type: 'text', label: 'Roll Number', admin: { width: '25%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'applicantName', type: 'text', required: true, label: "Applicant's Name", admin: { width: '35%' } },
            { name: 'contactNo', type: 'text', label: 'Contact Number', admin: { width: '25%' } },
            { name: 'email', type: 'email', required: true, index: true, label: 'Email ID', admin: { width: '25%' } },
            { name: 'emailVerified', type: 'checkbox', label: 'OTP Verified', defaultValue: false, admin: { width: '15%' } },
          ],
        },
        {
          name: 'address',
          type: 'textarea',
          label: 'Address',
        },
        {
          type: 'row',
          fields: [
            { name: 'programme', type: 'text', label: 'Programme / Class', admin: { width: '35%' } },
            { name: 'college', type: 'text', label: 'College / Institution', admin: { width: '40%' } },
            { name: 'studentLevel', type: 'text', label: 'UG / PG / Research', admin: { width: '25%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'organizationUnitCode', type: 'text', label: 'Organization Unit Code', admin: { width: '30%' } },
            { name: 'organizationUnitName', type: 'text', label: 'Organization Unit / Department', admin: { width: '70%' } },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Grievance Details & Attachment',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'categoryGroup', type: 'text', label: 'Group Code', admin: { width: '25%' } },
            { name: 'categoryGroupLabel', type: 'text', label: 'Category Group', admin: { width: '25%' } },
            { name: 'category', type: 'text', label: 'Category Code', admin: { width: '25%' } },
            { name: 'categoryLabel', type: 'text', label: 'Grievance Category', admin: { width: '25%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'grievanceLevel', type: 'text', label: 'Grievance Level', admin: { width: '50%' } },
            { name: 'grievancePriority', type: 'text', label: 'Grievance Priority', admin: { width: '50%' } },
          ],
        },
        { name: 'description', type: 'textarea', required: true, label: 'Description' },
        { name: 'proposedSolution', type: 'textarea', label: 'Proposed Solution' },
        {
          type: 'row',
          fields: [
            { name: 'hasAttachment', type: 'checkbox', label: 'Has Document Upload', defaultValue: false, admin: { width: '25%' } },
            { name: 'document', type: 'upload', relationTo: 'media', label: 'Supporting Document', admin: { width: '50%' } },
            { name: 'declarationAccepted', type: 'checkbox', label: 'Declaration Accepted', defaultValue: true, admin: { width: '25%' } },
          ],
        },
        {
          name: 'extraFields',
          type: 'json',
          label: 'Custom Configured Fields',
          admin: { description: 'Values for any additional custom fields added in Template 5: Grievance Portal settings.' },
        },
      ],
    },
    {
      name: 'submissionMeta',
      type: 'group',
      label: 'Submission Audit',
      admin: { position: 'sidebar' },
      fields: [
        { name: 'ipAddress', type: 'text', label: 'IP Address', admin: { readOnly: true } },
        { name: 'userAgent', type: 'text', label: 'User Agent', admin: { readOnly: true } },
        { name: 'routingSummary', type: 'text', label: 'Routing Match Summary', admin: { readOnly: true } },
        { name: 'supportTicketNumber', type: 'text', label: 'Linked Support Ticket #', admin: { readOnly: true } },
      ],
    },
  ],
  timestamps: true,
}
