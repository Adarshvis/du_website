import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'
import sharp from 'sharp'
import { withRowLabels } from './lib/rowLabels'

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
  collections: withRowLabels([Pages, OxPages, UbPages, UqPages, DuPages, DuNotices, News, Events, Locations, Media, OxMedia, UbMedia, UqMedia, DuMedia, AdminNotifications, Users]),
  globals: withRowLabels([Alerts, Header, Footer, SiteSettings, OxThemeSettings, OxHeader, OxFooter, UbThemeSettings, UbHeader, UbFooter, UqThemeSettings, UqHeader, UqFooter, DuThemeSettings, DuHeader, DuFooter]),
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
        roundRobin: false,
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
    }),
    supportPostgresTransactionFix(),
  ],
})

