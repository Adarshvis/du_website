import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { News } from './collections/News'
import { Events } from './collections/Events'
import { Locations } from './collections/Locations'
import { Pages } from './collections/Pages'

import { Alerts } from './globals/Alerts'
import { Header } from './globals/Header'
import { Footer } from './globals/Footer'
import { SiteSettings } from './globals/SiteSettings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Pages, News, Events, Locations, Media, Users],
  globals: [Alerts, Header, Footer, SiteSettings],
  editor: lexicalEditor(),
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
})

