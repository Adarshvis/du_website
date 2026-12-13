import type { Config, Plugin } from 'payload'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'
import sharp from 'sharp'
import { withRowLabels } from './lib/rowLabels'
import { applyRbacToCollections, applyRbacToGlobals, applyRbacToSupportCollection } from './lib/rbacConfig'

import { supportPlugin } from '@consilioweb/payload-support'
import { duSmtpEmailAdapter } from './lib/emailAdapter'
import { supportPostgresTransactionFix } from './lib/supportPostgresFix'
import { Users } from './collections/Users'
import { AdminNotifications } from './collections/AdminNotifications'
import { Media } from './collections/Media'
import { OxMedia } from './collections/OxMedia'
import { News } from './collections/News'
import { Events } from './collections/Events'
import { Locations } from './collections/Locations'
import { Pages } from './collections/Pages'
import { OxPages } from './collections/OxPages'
import { UbPages } from './collections/UbPages'
import { UbMedia } from './collections/UbMedia'
import { UqPages } from './collections/UqPages'
import { UqMedia } from './collections/UqMedia'
import { DuPages } from './collections/DuPages'
import { DuMedia } from './collections/DuMedia'
import { DuNotices } from './collections/DuNotices'
import { Grievances } from './collections/Grievances'
import { AdminRoles } from './collections/AdminRoles'

import { Alerts } from './globals/Alerts'
import { Header } from './globals/Header'
import { Footer } from './globals/Footer'
import { SiteSettings } from './globals/SiteSettings'
import { OxThemeSettings } from './globals/OxThemeSettings'
import { OxHeader } from './globals/OxHeader'
import { OxFooter } from './globals/OxFooter'
import { UbHeader, UbFooter, UbThemeSettings } from './globals/UbChrome'
import { UqThemeSettings } from './globals/UqThemeSettings'
import { UqHeader } from './globals/UqHeader'
import { UqFooter } from './globals/UqFooter'
import { DuThemeSettings } from './globals/DuThemeSettings'
import { DuHeader } from './globals/DuHeader'
import { DuFooter } from './globals/DuFooter'
import { DuGrievanceSettings } from './globals/DuGrievanceSettings'
import { AdminAccessSettings } from './globals/AdminAccessSettings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

/**
 * Hard ceiling for any single upload, in MB (env UPLOAD_HARD_LIMIT_MB, default 500).
 * Payload's own defaults are 20 MB per file and 50 MB per multipart request, which is what made
 * e.g. a 27 MB hero video fail with 413 "File size limit has been reached". The editor-facing
 * limits live in Site Settings and are enforced by the Media beforeOperation hook; this only
 * stops the multipart parser from buffering arbitrarily large bodies. Any reverse proxy in front
 * of the app must allow at least this much (see docs/UPLOADS.md).
 */
const UPLOAD_HARD_LIMIT_MB = Number(process.env.UPLOAD_HARD_LIMIT_MB) > 0 ? Number(process.env.UPLOAD_HARD_LIMIT_MB) : 500
const UPLOAD_HARD_LIMIT_BYTES = Math.floor(UPLOAD_HARD_LIMIT_MB * 1024 * 1024)

const enhanceSupportPlugin = (): Plugin => (incomingConfig: Config): Config => ({
  ...incomingConfig,
  collections: (incomingConfig.collections || []).map((col) => {
    const base =
      col.slug === 'knowledge-base'
        ? {
            ...col,
            labels: { singular: 'Knowledge Base Article', plural: 'Knowledge Base' },
            admin: { ...col.admin, hidden: false, group: 'Support' },
          }
        : col
    return applyRbacToSupportCollection(base)
  }),
})

export default buildConfig({
  routes: {
    admin: '/du-admin',
  },
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    components: {
      afterNavLinks: ['/components/admin/SupportNavLinks#SupportNavLinks'],
      views: {
        login: {
          Component: '/components/admin/AdminLoginServerView#AdminLoginServerView',
          path: '/login',
        },
      },
    },
  },
  collections: applyRbacToCollections(
    withRowLabels([
      Pages,
      OxPages,
      UbPages,
      UqPages,
      DuPages,
      DuNotices,
      Grievances,
      News,
      Events,
      Locations,
      Media,
      OxMedia,
      UbMedia,
      UqMedia,
      DuMedia,
      AdminNotifications,
      AdminRoles,
      Users,
    ]),
  ),
  globals: applyRbacToGlobals(
    withRowLabels([
      Alerts,
      Header,
      Footer,
      SiteSettings,
      OxThemeSettings,
      OxHeader,
      OxFooter,
      UbThemeSettings,
      UbHeader,
      UbFooter,
      UqThemeSettings,
      UqHeader,
      UqFooter,
      DuThemeSettings,
      DuHeader,
      DuFooter,
      DuGrievanceSettings,
      AdminAccessSettings,
    ]),
  ),
  editor: lexicalEditor(),
  email: duSmtpEmailAdapter,
  secret: process.env.PAYLOAD_SECRET || 'du_cms_super_secret_payload_encryption_key_2026_usf_portal!',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    // PAYLOAD_PUSH=false skips the interactive dev schema push (npm run db:push applies it non-interactively)
    push: process.env.PAYLOAD_PUSH !== 'false',
    pool: {
      connectionString: process.env.DATABASE_URI || 'postgresql://postgres:postgres@127.0.0.1:5432/du_cms',
    },
  }),
  sharp,
  upload: {
    limits: { fileSize: UPLOAD_HARD_LIMIT_BYTES },
    // Whole multipart body = file + _payload JSON + boundaries; 1 MB of slack for the non-file parts
    // so the per-file limit (and its clearer message) is what trips first.
    requestSizeLimit: UPLOAD_HARD_LIMIT_BYTES + 1024 * 1024,
    // Over-limit requests are aborted early with a 413 JSON error that the admin shows as a toast.
    abortOnLimit: true,
    responseOnLimit: `File is larger than the server's maximum upload size of ${UPLOAD_HARD_LIMIT_MB} MB.`,
  },
  plugins: [
    supportPlugin({
      features: {
        ai: false,
        chatbot: false,
        chat: false,
        timeTracking: false,
        roundRobin: true,
        customStatuses: false,
        sla: true,
        satisfaction: true,
        emailTracking: true,
        canned: true,
        merge: true,
        snooze: true,
        externalMessages: true,
        clientHistory: true,
        activityLog: true,
        splitTicket: true,
        scheduledReplies: true,
        autoClose: true,
        webhooks: true,
        macros: true,
        collisionDetection: true,
        signatures: true,
        bulkActions: true,
        commandPalette: true,
        knowledgeBase: true,
        pendingEmails: true,
        authLogs: true,
      },
      ticketNumber: { prefix: 'DU-', padding: 4 },
      basePath: '/support',
      userCollectionSlug: 'users',
      notificationSlug: 'admin-notifications',
      capabilities: {
        inboundEmail: {
          secret: process.env.SUPPORT_WEBHOOK_SECRET || '',
          secretHeader: 'x-webhook-secret',
          handle: async (req, input) => {
            const senderEmail = (input.senderEmail || '').trim().toLowerCase()
            const rawSubject = (input.subject || 'Support request').trim()
            const subject = rawSubject.replace(/^(re|fw|fwd):\s*/i, '').trim() || rawSubject
            const bodyText =
              (input.body || '').trim() ||
              (input.htmlBody || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
            if (!senderEmail || !bodyText) {
              return Response.json({ error: 'senderEmail and body are required' }, { status: 400 })
            }

            const existingClient = await req.payload.find({
              collection: 'support-clients' as any,
              where: { email: { equals: senderEmail } },
              limit: 1,
              depth: 0,
              overrideAccess: true,
            })
            const clientId = existingClient.docs[0]?.id

            const pending = await req.payload.create({
              collection: 'pending-emails' as any,
              data: {
                senderEmail,
                senderName: (input.senderName || '').trim() || undefined,
                subject,
                rawSubject,
                body: bodyText,
                bodyHtml: input.htmlBody || undefined,
                client: clientId || undefined,
                cc: input.cc || undefined,
                recipientEmail: input.recipientEmail || undefined,
                status: 'pending',
              } as any,
              overrideAccess: true,
            })

            await req.payload
              .create({
                collection: 'admin-notifications' as any,
                data: {
                  title: `Pending inbound email from ${senderEmail}`,
                  message: subject.slice(0, 160),
                  type: 'info',
                  link: '/du-admin/support/emails',
                  read: false,
                } as any,
                overrideAccess: true,
              })
              .catch(() => {})

            return Response.json({ ok: true, id: pending.id, matchedClient: Boolean(clientId) }, { status: 201 })
          },
        },
      },
    }),
    enhanceSupportPlugin(),
    supportPostgresTransactionFix(),
  ],
})

