import type { EmailAdapter } from 'payload'
import { sendSmtpMail } from './adminMessaging'

/**
 * Payload email adapter backed by Nodemailer and runtime SiteSettings / .env SMTP config.
 * Automatically powers Payload auth emails, Support ticket emails, and Admin 2FA OTP emails.
 */
export const duSmtpEmailAdapter: EmailAdapter = ({ payload }) => {
  const defaultFromAddress = (process.env.SMTP_FROM_ADDRESS || process.env.SMTP_USER || 'noreply@du.ac.in').trim()
  const defaultFromName = (process.env.SMTP_FROM_NAME || 'University of Delhi CMS').trim()

  return {
    name: 'du-smtp',
    defaultFromAddress,
    defaultFromName,
    sendEmail: async (message) => {
      return sendSmtpMail({
        payload,
        message,
        allowUnconfiguredConsoleFallback: true,
      })
    },
  }
}
