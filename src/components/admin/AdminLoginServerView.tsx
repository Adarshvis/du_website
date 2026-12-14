import React from 'react'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'
import { formatAdminURL, getSafeRedirect } from 'payload/shared'
import { AdminLoginClient } from './AdminLoginClient'

export function AdminLoginServerView({ initPageResult, searchParams }: AdminViewServerProps) {
  const { req } = initPageResult
  const {
    payload: { config },
    user,
  } = req

  const adminRoute = config?.routes?.admin ?? '/du-admin'
  const forgotRoute = config?.admin?.routes?.forgot ?? '/forgot'
  const redirectTo = getSafeRedirect({
    fallbackTo: adminRoute,
    redirectTo: searchParams?.redirect ?? adminRoute,
  })

  if (user) {
    redirect(redirectTo)
  }

  const forgotHref = formatAdminURL({
    adminRoute,
    path: forgotRoute,
  })

  return (
    <div style={{ width: '100%', padding: '24px 16px' }}>
      <AdminLoginClient redirectTo={redirectTo} forgotHref={forgotHref} />
    </div>
  )
}
