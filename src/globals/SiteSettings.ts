import type { FieldAccess, GlobalConfig } from 'payload'
import { DEFAULT_MAX_IMAGE_MB, UPLOAD_HARD_LIMIT_MB, UPLOAD_SETTINGS_SLUG, clearUploadLimitsCache } from '../collections/Media'
import { clearMessagingConfigCache } from '../lib/adminMessaging'
import { FONTS, THEME_ROLES, themeColorFields } from './palette'
import { resolveEffectivePermissions } from '../lib/rbac'

const isAdminUser: FieldAccess = ({ req }) =>
  resolveEffectivePermissions(req.user).isSuperAdmin

export const SiteSettings: GlobalConfig = {
  slug: UPLOAD_SETTINGS_SLUG,
  label: 'Site Settings & SEO',
  access: { read: () => true },
  hooks: {
    // Upload & messaging helpers cache settings for 30 s; drop caches so a save applies immediately.
    afterChange: [
      () => {
        clearUploadLimitsCache()
        clearMessagingConfigCache()
      },
    ],
  },
  fields: [
    {
      name: 'siteTemplate',
      type: 'select',
      label: 'Site template',
      required: true,
      defaultValue: 'du',
      options: [
        { label: 'Template 1', value: 'usf' },
        { label: 'Template 2', value: 'ox' },
        { label: 'Template 3', value: 'ub' },
        { label: 'Template 4', value: 'unique' },
        { label: 'Template 5', value: 'du' },
      ],
      admin: {
        description:
          'Switches the active website design. Content is shared: write a page once in any template (Pages, Template 2 Pages or Template 3 Pages) and the other templates show it automatically, re-built from its own blocks — images, text, links, cards, stats, accordions, news/events feeds. A page that exists in the active template with the same slug always wins, so create one only where you want that template to look different. Header/Footer menus, logo, social and legal links also fill in from the other template when left empty.',
      },
    },
    { name: 'siteTitle', type: 'text', label: 'Default Site Title' },
    { name: 'metaDescription', type: 'textarea', label: 'Default Meta Description' },
    { name: 'keywords', type: 'text', label: 'Meta Keywords' },
    { name: 'ogImage', type: 'upload', relationTo: 'media', label: 'Default Social Share (OG) Image' },
    { name: 'favicon', type: 'upload', relationTo: 'media', label: 'Favicon' },
    { name: 'logo', type: 'upload', relationTo: 'media', label: 'Site Logo (header, unless Header overrides)' },
    {
      name: 'newsListing',
      type: 'group',
      label: 'News Listing Page (/news)',
      fields: [
        { name: 'heading', type: 'text', label: 'Heading' },
        { name: 'intro', type: 'textarea', label: 'Intro Text' },
        { name: 'metaDescription', type: 'textarea', label: 'Meta Description' },
        { name: 'emptyText', type: 'text', label: 'Text When There Are No Articles' },
        { name: 'returnLabel', type: 'text', label: 'Article page: return-to-listing link label' },
        { name: 'archiveText', type: 'textarea', label: 'Article footer: News Archive text' },
        {
          name: 'archiveYears',
          type: 'array',
          label: 'Article footer: News Archive links',
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'url', type: 'text', required: true },
          ],
        },
        { name: 'inTheNewsHeading', type: 'text', label: 'Article footer: "USF in the News" heading' },
        {
          name: 'inTheNews',
          type: 'array',
          label: 'Article footer: USF in the News items',
          fields: [
            { name: 'title', type: 'text', required: true },
            { name: 'url', type: 'text', required: true },
            { name: 'date', type: 'text', label: 'Date label (e.g. October 28, 2026)' },
          ],
        },
        { name: 'inTheNewsMoreLabel', type: 'text', label: 'USF in the News: more link label' },
        { name: 'inTheNewsMoreUrl', type: 'text', label: 'USF in the News: more link URL' },
      ],
    },
    {
      name: 'theme',
      type: 'group',
      label: 'Theme',
      admin: { description: 'Site-wide color overrides. "Original" keeps the original USF colors; pick a palette color or "Custom hex…" to override a role.' },
      fields: [
        {
          name: 'font',
          type: 'select',
          label: 'Font',
          defaultValue: 'default',
          admin: {
            description:
              'Applies to every template (body and headings). "Original" keeps each template’s own fonts, including the Template 2 / Template 3 Theme font settings.',
          },
          options: Object.entries(FONTS).map(([value, f]) => ({ label: f.label, value })),
        },
        ...THEME_ROLES.flatMap((r) => themeColorFields(r.name, r.label)),
      ],
    },
    {
      // Unnamed collapsible: fields stay top-level on the global (siteSettings.maxVideoUploadMB).
      type: 'collapsible',
      label: 'Uploads',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'maxVideoUploadMB',
          type: 'number',
          label: 'Max video upload size (MB)',
          defaultValue: 50,
          min: 1,
          max: UPLOAD_HARD_LIMIT_MB,
          admin: {
            step: 1,
            description: `Applies to every video uploaded to the Media library (MP4/WebM only). Larger uploads are rejected. Hard ceiling: ${UPLOAD_HARD_LIMIT_MB} MB. The web server / reverse proxy in front of the CMS must also allow uploads of this size (see docs/UPLOADS.md).`,
          },
        },
        {
          name: 'maxImageUploadMB',
          type: 'number',
          label: 'Max image upload size (MB)',
          defaultValue: DEFAULT_MAX_IMAGE_MB,
          min: 1,
          max: UPLOAD_HARD_LIMIT_MB,
          admin: {
            step: 1,
            description: `Applies to every image uploaded to the Media library. Larger uploads are rejected. Hard ceiling: ${UPLOAD_HARD_LIMIT_MB} MB. The web server / reverse proxy must also allow this size (see docs/UPLOADS.md).`,
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Email (SMTP) & SMS OTP Settings',
      admin: {
        initCollapsed: true,
        description:
          'Configure SMTP for outbound admin OTP / system emails and Twilio or HTTP Webhook for Phone SMS OTPs. Admin-only fields override .env values when enabled.',
      },
      fields: [
        {
          name: 'smtp',
          type: 'group',
          label: 'SMTP Server',
          access: { read: isAdminUser, update: isAdminUser },
          fields: [
            {
              name: 'enabled',
              type: 'checkbox',
              defaultValue: false,
              label: 'Override .env SMTP settings from Site Settings',
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'host',
                  type: 'text',
                  label: 'SMTP Host',
                  admin: { width: '50%', placeholder: 'smtp.gmail.com' },
                },
                {
                  name: 'port',
                  type: 'number',
                  label: 'SMTP Port',
                  defaultValue: 587,
                  admin: { width: '25%' },
                },
                {
                  name: 'secure',
                  type: 'checkbox',
                  defaultValue: false,
                  label: 'SSL/TLS (Port 465)',
                  admin: { width: '25%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'user',
                  type: 'text',
                  label: 'SMTP Username',
                  admin: { width: '50%' },
                },
                {
                  name: 'pass',
                  type: 'text',
                  label: 'SMTP Password / App Password',
                  admin: {
                    width: '50%',
                    description: 'Stored only for Admin users (hidden from public API reads). Leave blank to fall back to .env SMTP_PASS.',
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'fromAddress',
                  type: 'email',
                  label: 'Sender Email (From)',
                  admin: { width: '50%', placeholder: 'noreply@du.ac.in' },
                },
                {
                  name: 'fromName',
                  type: 'text',
                  label: 'Sender Name',
                  admin: { width: '50%', placeholder: 'University of Delhi CMS' },
                },
              ],
            },
            {
              name: 'ignoreTls',
              type: 'checkbox',
              defaultValue: false,
              label: 'Allow self-signed TLS certificates',
            },
          ],
        },
        {
          name: 'sms',
          type: 'group',
          label: 'SMS OTP Gateway (Twilio / HTTP Webhook)',
          access: { read: isAdminUser, update: isAdminUser },
          fields: [
            {
              name: 'enabled',
              type: 'checkbox',
              defaultValue: false,
              label: 'Override .env SMS gateway settings from Site Settings',
            },
            {
              name: 'provider',
              type: 'select',
              defaultValue: 'auto',
              label: 'SMS Provider',
              options: [
                { label: 'Auto (Twilio if configured, else Webhook)', value: 'auto' },
                { label: 'Twilio SMS', value: 'twilio' },
                { label: 'Generic HTTP SMS API / Webhook', value: 'webhook' },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'twilioAccountSid',
                  type: 'text',
                  label: 'Twilio Account SID',
                  admin: { width: '34%' },
                },
                {
                  name: 'twilioAuthToken',
                  type: 'text',
                  label: 'Twilio Auth Token',
                  admin: { width: '33%' },
                },
                {
                  name: 'twilioFromNumber',
                  type: 'text',
                  label: 'Twilio From Number',
                  admin: { width: '33%', placeholder: '+15551234567' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'webhookUrl',
                  type: 'text',
                  label: 'HTTP SMS Gateway URL',
                  admin: { width: '55%', placeholder: 'https://api.msg91.com/...' },
                },
                {
                  name: 'webhookMethod',
                  type: 'select',
                  defaultValue: 'POST',
                  label: 'HTTP Method',
                  options: [
                    { label: 'POST (JSON)', value: 'POST' },
                    { label: 'GET (Query params)', value: 'GET' },
                  ],
                  admin: { width: '20%' },
                },
                {
                  name: 'webhookAuthHeader',
                  type: 'text',
                  label: 'Auth Header',
                  admin: { width: '25%', placeholder: 'Authorization: Bearer ...' },
                },
              ],
            },
            {
              name: 'webhookBodyTemplate',
              type: 'textarea',
              label: 'Optional POST JSON Template',
              admin: {
                description:
                  'Optional JSON payload supporting {{phone}}, {{otp}}, and {{message}} placeholders. Defaults to {"to","phone","otp","message"}.',
              },
            },
          ],
        },
        {
          name: 'messagingTest',
          type: 'ui',
          admin: {
            components: {
              Field: '/components/admin/MessagingTestPanel#MessagingTestPanel',
            },
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Support Portal & Helpdesk Settings',
      admin: {
        initCollapsed: true,
        description:
          'Configure user-facing Support Portal links/cards on /help and /contact-us, registration labels, contact fallbacks, and ticket category labels.',
      },
      fields: [
        {
          name: 'supportPortal',
          type: 'group',
          label: 'Support Portal',
          fields: [
            {
              name: 'enabled',
              type: 'checkbox',
              defaultValue: true,
              label: 'Show Support Helpdesk cards on /help and /contact-us',
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'portalTitle',
                  type: 'text',
                  defaultValue: 'DU Support & Helpdesk',
                  label: 'Portal Title',
                  admin: { width: '50%' },
                },
                {
                  name: 'helpHeading',
                  type: 'text',
                  defaultValue: 'Need Help or Want to Report an Issue?',
                  label: '/help & /contact-us Card Heading',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'portalSubtitle',
              type: 'textarea',
              defaultValue:
                'Submit support requests, report an issue, or track an existing query. Our team will respond as soon as possible.',
              label: 'Portal Hero Subtitle',
            },
            {
              name: 'helpBody',
              type: 'textarea',
              defaultValue:
                'Browse our Knowledge Base FAQs or submit a tracked support ticket to receive email updates from the University support team.',
              label: '/help & /contact-us Card Description',
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'newTicketLabel',
                  type: 'text',
                  defaultValue: 'Submit a Support Ticket',
                  label: 'New Ticket Button Label',
                  admin: { width: '34%' },
                },
                {
                  name: 'trackLabel',
                  type: 'text',
                  defaultValue: 'Track My Tickets',
                  label: 'Track Tickets Button Label',
                  admin: { width: '33%' },
                },
                {
                  name: 'faqLabel',
                  type: 'text',
                  defaultValue: 'Browse FAQ / Help',
                  label: 'FAQ Button Label',
                  admin: { width: '33%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'supportEmail',
                  type: 'text',
                  label: 'Public Support Email',
                  admin: { width: '50%', placeholder: 'support@du.ac.in' },
                },
                {
                  name: 'supportPhone',
                  type: 'text',
                  label: 'Urgent Support Phone (optional)',
                  admin: { width: '50%', placeholder: '+91 11 2766 7725' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'orgLabel',
                  type: 'text',
                  defaultValue: 'Department / College / Roll No.',
                  label: 'Registration Affiliation Label',
                  admin: { width: '50%' },
                },
                {
                  name: 'orgPlaceholder',
                  type: 'text',
                  defaultValue: 'e.g. Department of Computer Science or Roll No.',
                  label: 'Registration Affiliation Placeholder',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'cat',
              type: 'group',
              label: 'Ticket Category Display Labels (mapped to plugin enums)',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'questionLabel', type: 'text', defaultValue: 'General / Admissions & Exams', label: 'Question Label', admin: { width: '50%' } },
                    { name: 'questionDesc', type: 'text', defaultValue: 'Admissions, exams, general help', label: 'Question Description', admin: { width: '50%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'contentLabel', type: 'text', defaultValue: 'Website / Syllabus / Notice', label: 'Content Label', admin: { width: '50%' } },
                    { name: 'contentDesc', type: 'text', defaultValue: 'Page, notice, or syllabus fix', label: 'Content Description', admin: { width: '50%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'bugLabel', type: 'text', defaultValue: 'Technical / Portal Issue', label: 'Bug Label', admin: { width: '50%' } },
                    { name: 'bugDesc', type: 'text', defaultValue: 'Broken link or portal error', label: 'Bug Description', admin: { width: '50%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'featureLabel', type: 'text', defaultValue: 'New Service / Request', label: 'Feature Label', admin: { width: '50%' } },
                    { name: 'featureDesc', type: 'text', defaultValue: 'Enhancement or new service', label: 'Feature Description', admin: { width: '50%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'hostingLabel', type: 'text', defaultValue: 'Account / Email / Access', label: 'Hosting / Access Label', admin: { width: '50%' } },
                    { name: 'hostingDesc', type: 'text', defaultValue: 'Login, email, or access issue', label: 'Hosting / Access Description', admin: { width: '50%' } },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
