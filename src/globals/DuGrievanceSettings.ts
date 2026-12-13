import type { GlobalConfig } from 'payload'
import { DEFAULT_DU_GRIEVANCE_SETTINGS } from '../lib/du-grievance-defaults'

export const DuGrievanceSettings: GlobalConfig = {
  slug: 'du-grievance-settings',
  label: 'Template 5: Grievance Portal',
  access: {
    read: () => true,
  },
  admin: {
    group: 'Template 5',
    description:
      'Configure every aspect of the Template 5 Student Grievance Redressal form: page headings, field labels/visibility/required rules, Member Types, Colleges, Organization Units/Departments, Categories, OTP verification, file upload limits, notifications, and tracker copy.',
  },
  hooks: {
    beforeChange: [
      ({ data }) => {
        if (data && typeof data === 'object') {
          data.seeded = true
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'seeded',
      type: 'checkbox',
      defaultValue: false,
      admin: { hidden: true },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Page & Copy',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'pageHeading',
                  type: 'text',
                  label: 'Page Heading',
                  defaultValue: DEFAULT_DU_GRIEVANCE_SETTINGS.pageHeading,
                  required: true,
                  admin: { width: '50%' },
                },
                {
                  name: 'kicker',
                  type: 'text',
                  label: 'Header Eyebrow / Kicker',
                  defaultValue: DEFAULT_DU_GRIEVANCE_SETTINGS.kicker,
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'intro',
              type: 'textarea',
              label: 'Page Introduction',
              defaultValue: DEFAULT_DU_GRIEVANCE_SETTINGS.intro,
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'sectionHeading',
                  type: 'text',
                  label: 'Form Card Heading',
                  defaultValue: DEFAULT_DU_GRIEVANCE_SETTINGS.sectionHeading,
                  admin: { width: '50%' },
                },
                {
                  name: 'requireDeclaration',
                  type: 'checkbox',
                  label: 'Require Applicant Declaration Checkbox',
                  defaultValue: true,
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'infoBanner',
              type: 'textarea',
              label: 'Top Notice / Instruction Banner',
              defaultValue: DEFAULT_DU_GRIEVANCE_SETTINGS.infoBanner,
            },
            {
              name: 'declarationText',
              type: 'textarea',
              label: 'Declaration Statement',
              defaultValue: DEFAULT_DU_GRIEVANCE_SETTINGS.declarationText,
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'showTrackerTab',
                  type: 'checkbox',
                  label: 'Show "Track Submitted Grievance" Tab',
                  defaultValue: true,
                  admin: { width: '35%' },
                },
                {
                  name: 'trackerHeading',
                  type: 'text',
                  label: 'Tracker Tab Heading',
                  defaultValue: DEFAULT_DU_GRIEVANCE_SETTINGS.trackerHeading,
                  admin: { width: '65%' },
                },
              ],
            },
            {
              name: 'trackerIntro',
              type: 'textarea',
              label: 'Tracker Instructions',
              defaultValue: DEFAULT_DU_GRIEVANCE_SETTINGS.trackerIntro,
            },
            {
              name: 'helpLinks',
              type: 'array',
              label: 'Official SGRC & Policy Reference Links',
              dbName: 'du_grv_hl',
              admin: {
                initCollapsed: true,
                description: 'Shown beside/below the form for quick access to UGC regulations, e-Samadhan, and DU cells.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', required: true, label: 'Link Label', admin: { width: '45%' } },
                    { name: 'url', type: 'text', required: true, label: 'URL', admin: { width: '40%' } },
                    { name: 'newTab', type: 'checkbox', label: 'New Tab', defaultValue: true, admin: { width: '15%' } },
                  ],
                },
                { name: 'note', type: 'text', label: 'Short Description' },
              ],
            },
          ],
        },
        {
          label: 'Form Fields',
          fields: [
            {
              name: 'fields',
              type: 'array',
              label: 'Configurable Form Fields',
              dbName: 'du_grv_fld',
              admin: {
                initCollapsed: true,
                description:
                  'Reorder, hide/enable, rename labels, toggle required flags, or add new custom fields. Built-in keys: memberType, memberId, rollNo, applicantName, contactNo, email, address, programme, college, studentLevel, studentOu, departmentOu, categoryGroup, category, grievanceLevel, grievancePriority, description, solution, hasUpload, document.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'key', type: 'text', required: true, label: 'Field Key', admin: { width: '25%' } },
                    { name: 'label', type: 'text', required: true, label: 'Field Label', admin: { width: '45%' } },
                    { name: 'enabled', type: 'checkbox', label: 'Enabled', defaultValue: true, admin: { width: '15%' } },
                    { name: 'required', type: 'checkbox', label: 'Required', defaultValue: false, admin: { width: '15%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'fieldType',
                      type: 'select',
                      label: 'Control Type',
                      defaultValue: 'text',
                      required: true,
                      admin: { width: '35%' },
                      options: [
                        { label: 'Single-Line Text', value: 'text' },
                        { label: 'Phone / Mobile', value: 'tel' },
                        { label: 'Email Address', value: 'email' },
                        { label: 'Multi-Line Textarea', value: 'textarea' },
                        { label: 'Dropdown Select', value: 'select' },
                        { label: 'Searchable Dropdown', value: 'searchable-select' },
                        { label: 'File Upload', value: 'file' },
                      ],
                    },
                    {
                      name: 'visibleFor',
                      type: 'select',
                      label: 'Visibility Condition',
                      defaultValue: 'all',
                      required: true,
                      admin: { width: '40%' },
                      options: [
                        { label: 'Always Visible', value: 'all' },
                        { label: 'Students Only (Member Type = Student)', value: 'student_only' },
                        { label: 'Non-Students (Employee / Guest)', value: 'non_student' },
                        { label: 'Employees & Students (Hide for Guest)', value: 'employee_and_student' },
                        { label: 'Employees Only', value: 'employee_only' },
                        { label: 'Only when Upload Supporting Document = Yes', value: 'when_upload_yes' },
                      ],
                    },
                    {
                      name: 'width',
                      type: 'select',
                      label: 'Grid Width',
                      defaultValue: 'half',
                      admin: { width: '25%' },
                      options: [
                        { label: 'Half Width (2 cols)', value: 'half' },
                        { label: 'Full Width', value: 'full' },
                      ],
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'placeholder', type: 'text', label: 'Placeholder', admin: { width: '45%' } },
                    { name: 'helpText', type: 'text', label: 'Helper Text', admin: { width: '35%' } },
                    { name: 'maxWords', type: 'number', label: 'Max Words (optional)', admin: { width: '20%' } },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Dropdown Options',
          fields: [
            {
              name: 'memberTypes',
              type: 'array',
              label: 'Member Type Options',
              dbName: 'du_grv_mt',
              admin: { initCollapsed: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'value', type: 'text', required: true, label: 'Code / Value', admin: { width: '25%' } },
                    { name: 'label', type: 'text', required: true, label: 'Display Label', admin: { width: '55%' } },
                    { name: 'enabled', type: 'checkbox', label: 'Active', defaultValue: true, admin: { width: '20%' } },
                  ],
                },
              ],
            },
            {
              name: 'studentLevels',
              type: 'array',
              label: 'Academic Level Options (UG / PG / Research)',
              dbName: 'du_grv_sl',
              admin: { initCollapsed: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'value', type: 'text', required: true, label: 'Code / Value', admin: { width: '30%' } },
                    { name: 'label', type: 'text', required: true, label: 'Display Label', admin: { width: '50%' } },
                    { name: 'enabled', type: 'checkbox', label: 'Active', defaultValue: true, admin: { width: '20%' } },
                  ],
                },
              ],
            },
            {
              name: 'categoryGroups',
              type: 'array',
              label: 'Grievance Category Groups',
              dbName: 'du_grv_cg',
              admin: { initCollapsed: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'value', type: 'text', required: true, label: 'Group Code', admin: { width: '20%' } },
                    { name: 'label', type: 'text', required: true, label: 'Group Name', admin: { width: '50%' } },
                    {
                      name: 'memberTypes',
                      type: 'text',
                      label: 'Member Type Codes (comma-sep)',
                      admin: { width: '30%', placeholder: 'e.g. 12 or 11,14' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'categories',
              type: 'array',
              label: 'Grievance Categories',
              dbName: 'du_grv_cat',
              admin: { initCollapsed: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'value', type: 'text', required: true, label: 'Category Code', admin: { width: '18%' } },
                    { name: 'label', type: 'text', required: true, label: 'Category Label', admin: { width: '44%' } },
                    { name: 'groupValue', type: 'text', label: 'Group Code', admin: { width: '18%' } },
                    { name: 'memberTypes', type: 'text', label: 'Member Types', admin: { width: '20%', placeholder: '12' } },
                  ],
                },
              ],
            },
            {
              name: 'grievanceLevels',
              type: 'array',
              label: 'Grievance Level Options',
              dbName: 'du_grv_gl',
              admin: { initCollapsed: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'value', type: 'text', required: true, label: 'Value', admin: { width: '25%' } },
                    { name: 'label', type: 'text', required: true, label: 'Label', admin: { width: '55%' } },
                    { name: 'enabled', type: 'checkbox', label: 'Active', defaultValue: true, admin: { width: '20%' } },
                  ],
                },
              ],
            },
            {
              name: 'grievancePriorities',
              type: 'array',
              label: 'Grievance Priority Options',
              dbName: 'du_grv_gp',
              admin: { initCollapsed: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'value', type: 'text', required: true, label: 'Value', admin: { width: '25%' } },
                    { name: 'label', type: 'text', required: true, label: 'Label', admin: { width: '55%' } },
                    { name: 'enabled', type: 'checkbox', label: 'Active', defaultValue: true, admin: { width: '20%' } },
                  ],
                },
              ],
            },
            {
              name: 'colleges',
              type: 'array',
              label: 'Colleges / Constituent Institutions',
              dbName: 'du_grv_col',
              admin: { initCollapsed: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'value', type: 'text', required: true, label: 'Value', admin: { width: '40%' } },
                    { name: 'label', type: 'text', required: true, label: 'College Name', admin: { width: '45%' } },
                    { name: 'enabled', type: 'checkbox', label: 'Active', defaultValue: true, admin: { width: '15%' } },
                  ],
                },
              ],
            },
            {
              name: 'organizationUnits',
              type: 'array',
              label: 'Organization Units / Departments / Branches',
              dbName: 'du_grv_ou',
              admin: { initCollapsed: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'code', type: 'text', required: true, label: 'Unit Code', admin: { width: '20%' } },
                    { name: 'label', type: 'text', required: true, label: 'Unit / Department Name', admin: { width: '55%' } },
                    {
                      name: 'studentLevels',
                      type: 'text',
                      label: 'Student Levels (comma-sep)',
                      admin: { width: '25%', placeholder: 'UG,PG,RESEARCH' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'OTP, Uploads & Alerts',
          fields: [
            {
              name: 'otp',
              type: 'group',
              label: 'Email OTP Verification',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'enabled', type: 'checkbox', label: 'Require Email OTP Before Submit', defaultValue: true, admin: { width: '40%' } },
                    { name: 'expiryMinutes', type: 'number', label: 'OTP Expiry (minutes)', defaultValue: 10, admin: { width: '30%' } },
                    { name: 'resendCooldownSeconds', type: 'number', label: 'Resend Cooldown (sec)', defaultValue: 60, admin: { width: '30%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'sendButtonLabel', type: 'text', label: 'Send OTP Button Label', defaultValue: 'Get OTP', admin: { width: '33%' } },
                    { name: 'verifyButtonLabel', type: 'text', label: 'Verify OTP Button Label', defaultValue: 'Verify OTP', admin: { width: '33%' } },
                    { name: 'otpFieldLabel', type: 'text', label: 'OTP Input Label', defaultValue: 'Enter Email OTP', admin: { width: '34%' } },
                  ],
                },
                { name: 'verifiedMessage', type: 'text', label: 'Verified Feedback Message', defaultValue: DEFAULT_DU_GRIEVANCE_SETTINGS.otp.verifiedMessage },
                { name: 'emailSubject', type: 'text', label: 'OTP Email Subject', defaultValue: DEFAULT_DU_GRIEVANCE_SETTINGS.otp.emailSubject },
                { name: 'emailIntro', type: 'textarea', label: 'OTP Email Body Intro', defaultValue: DEFAULT_DU_GRIEVANCE_SETTINGS.otp.emailIntro },
              ],
            },
            {
              name: 'attachments',
              type: 'group',
              label: 'Document Upload Constraints',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'maxSizeMB', type: 'number', label: 'Max File Size (MB)', defaultValue: 10, admin: { width: '35%' } },
                    { name: 'allowedExtensions', type: 'text', label: 'Allowed Extensions (comma-sep)', defaultValue: 'jpg,jpeg,pdf,png', admin: { width: '65%' } },
                  ],
                },
              ],
            },
            {
              name: 'buttons',
              type: 'group',
              label: 'Buttons & Submission Messages',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'submitLabel', type: 'text', label: 'Submit Button Text', defaultValue: 'Submit Grievance', admin: { width: '50%' } },
                    { name: 'resetLabel', type: 'text', label: 'Reset / Cancel Button Text', defaultValue: 'Cancel / Reset', admin: { width: '50%' } },
                  ],
                },
                { name: 'successHeading', type: 'text', label: 'Success Banner Heading', defaultValue: DEFAULT_DU_GRIEVANCE_SETTINGS.buttons.successHeading },
                { name: 'successMessage', type: 'textarea', label: 'Success Message', defaultValue: DEFAULT_DU_GRIEVANCE_SETTINGS.buttons.successMessage },
              ],
            },
            {
              name: 'notifications',
              type: 'group',
              label: 'Email Notifications & Workflow Integration',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'sendApplicantConfirmation', type: 'checkbox', label: 'Email Receipt to Applicant', defaultValue: true, admin: { width: '33%' } },
                    { name: 'sendStatusUpdateEmail', type: 'checkbox', label: 'Email Applicant on Status Change', defaultValue: true, admin: { width: '34%' } },
                    { name: 'createAdminNotification', type: 'checkbox', label: 'Create Admin Notification Alert', defaultValue: true, admin: { width: '33%' } },
                  ],
                },
                {
                  name: 'confirmationSubject',
                  type: 'text',
                  label: 'Applicant Confirmation Subject (supports {{ref}})',
                  defaultValue: DEFAULT_DU_GRIEVANCE_SETTINGS.notifications.confirmationSubject,
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'adminAlertEmails',
                      type: 'text',
                      label: 'Nodal Officer / Admin Alert Emails (comma-sep)',
                      admin: { width: '60%', placeholder: 'grievance@du.ac.in, dsw@du.ac.in' },
                    },
                    {
                      name: 'adminAlertSubject',
                      type: 'text',
                      label: 'Admin Alert Subject (supports {{ref}})',
                      defaultValue: DEFAULT_DU_GRIEVANCE_SETTINGS.notifications.adminAlertSubject,
                      admin: { width: '40%' },
                    },
                  ],
                },
                {
                  name: 'createSupportTicket',
                  type: 'checkbox',
                  label: 'Also mirror submitted grievances into Support Tickets',
                  defaultValue: false,
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
