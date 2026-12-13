import React from 'react'
import { AcceptInviteClient } from '@/components/admin/AcceptInviteClient'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function AcceptInvitePage({ searchParams }: Props) {
  const sp = await searchParams
  const rawToken = sp?.token
  const rawEmail = sp?.email
  const token = Array.isArray(rawToken) ? rawToken[0] || '' : rawToken || ''
  const email = Array.isArray(rawEmail) ? rawEmail[0] || '' : rawEmail || ''

  return (
    <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '36px 16px' }}>
      <AcceptInviteClient email={email} token={token} loginHref="/du-admin/login" />
    </main>
  )
}
