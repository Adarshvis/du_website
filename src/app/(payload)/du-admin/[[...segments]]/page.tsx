import type { Metadata } from 'next'
import { headers } from 'next/headers'
import Link from 'next/link'
import config from '@payload-config'
import { getPayload } from 'payload'
import { RootPage, generatePageMetadata } from '@payloadcms/next/views'
import { importMap } from '../importMap'
import { hasModuleAccess } from '@/lib/rbac'

type Args = {
  params: Promise<{
    segments: string[]
  }>
  searchParams: Promise<{
    [key: string]: string | string[]
  }>
}

export const generateMetadata = ({ params, searchParams }: Args): Promise<Metadata> =>
  generatePageMetadata({ config, params, searchParams })

const SUPPORT_ADMIN_SEGMENTS = new Set(['settings', 'logs', 'tracking', 'billing'])

const Page = async ({ params, searchParams }: Args) => {
  const { segments = [] } = await params
  const first = String(segments[0] || '').toLowerCase()
  const second = String(segments[1] || '').toLowerCase()

  if (first === 'support' || first === 'import-conversation') {
    const payload = await getPayload({ config })
    const { user } = await payload.auth({ headers: await headers() })
    const requiredTier = first === 'support' && SUPPORT_ADMIN_SEGMENTS.has(second) ? 'full' : 'manage'
    if (user && !hasModuleAccess(user, 'support', requiredTier)) {
      return (
        <div style={{ maxWidth: 520, margin: '80px auto', padding: 28, fontFamily: 'sans-serif', border: '1px solid #333', borderRadius: 10 }}>
          <h1 style={{ margin: '0 0 10px', fontSize: '1.35rem' }}>Permission Restricted</h1>
          <p style={{ margin: '0 0 18px', opacity: 0.85, lineHeight: 1.5 }}>
            Your assigned role does not include permission to access the Helpdesk / Support section.
          </p>
          <Link href="/du-admin" style={{ fontWeight: 600 }}>
            Return to Admin Dashboard &rarr;
          </Link>
        </div>
      )
    }
  }

  return RootPage({ config, params, searchParams, importMap })
}

export default Page
