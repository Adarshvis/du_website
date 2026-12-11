import { APIError, type CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'phone', 'role', 'twoFactorEnabled'],
  },
  auth: true,
  hooks: {
    beforeLogin: [
      ({ req, user }) => {
        if (req.context?.admin2faVerified === true) {
          return user
        }
        if (req.context?.admin2faCredentialCheck === true) {
          // Checked by /api/admin-2fa/login after verifying password and lockout state,
          // aborting before loginOperation writes any session cookie or JWT.
          req.context.admin2faVerifiedUser = user
          throw new APIError('TWO_FACTOR_CREDENTIAL_CHECK_PASSED', 200)
        }
        if (user?.twoFactorEnabled !== false) {
          throw new APIError(
            'Two-step verification is required for admin accounts. Please sign in at /du-admin/login.',
            403,
          )
        }
        return user
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Full Name',
    },
    {
      name: 'phone',
      type: 'text',
      label: 'Phone Number (SMS OTP)',
      admin: {
        placeholder: '+919876543210',
        description:
          'Mobile number with country code used to receive two-step verification OTPs via SMS when chosen on login.',
      },
    },
    {
      name: 'role',
      type: 'select',
      defaultValue: 'admin',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Editor', value: 'editor' },
      ],
      required: true,
    },
    {
      name: 'twoFactorEnabled',
      type: 'checkbox',
      defaultValue: true,
      label: 'Require 2-Step Verification (OTP)',
      admin: {
        position: 'sidebar',
        description: 'Requires a 6-digit verification code via Email or Phone after password login.',
      },
    },
    {
      name: 'twoFactorCodeHash',
      type: 'text',
      access: { create: () => false, read: () => false, update: () => false },
      admin: { hidden: true },
    },
    {
      name: 'twoFactorExpiresAt',
      type: 'date',
      access: { create: () => false, read: () => false, update: () => false },
      admin: { hidden: true },
    },
    {
      name: 'twoFactorChannel',
      type: 'text',
      access: { create: () => false, read: () => false, update: () => false },
      admin: { hidden: true },
    },
    {
      name: 'twoFactorAttempts',
      type: 'number',
      defaultValue: 0,
      access: { create: () => false, read: () => false, update: () => false },
      admin: { hidden: true },
    },
    {
      name: 'twoFactorChallengeId',
      type: 'text',
      access: { create: () => false, read: () => false, update: () => false },
      admin: { hidden: true },
    },
  ],
}

