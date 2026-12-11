import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { sendAdminSms, sendSmtpMail, verifySmtpConnection } from '@/lib/adminMessaging'

export async function POST(req: Request) {
  try {
    const payload = await getPayload({ config: configPromise })
    const { user } = await payload.auth({ headers: req.headers })

    if (!user || user.collection !== 'users' || (user as { role?: string }).role !== 'admin') {
      return NextResponse.json({ error: 'Admin authorization required.' }, { status: 403 })
    }

    const body = (await req.json().catch(() => null)) as {
      action?: 'test-smtp' | 'test-sms'
      to?: string
      smtp?: Record<string, any>
      sms?: Record<string, any>
    } | null

    if (body?.action === 'test-smtp') {
      const recipient = (body.to || user.email || '').trim()
      if (!recipient) {
        return NextResponse.json({ error: 'Enter a recipient email address to send a test email.' }, { status: 400 })
      }
      const verified = await verifySmtpConnection({ payload, overrideSmtp: body.smtp })
      const sent = await sendSmtpMail({
        payload,
        overrideSmtp: body.smtp,
        allowUnconfiguredConsoleFallback: false,
        message: {
          to: recipient,
          subject: 'DU CMS — SMTP Configuration Test',
          text: `Your SMTP server (${verified.host}:${verified.port}) is working correctly with University of Delhi CMS.`,
          html: `<div style="font-family: sans-serif; padding: 16px;">
            <h3>DU CMS SMTP Test Passed</h3>
            <p>Your SMTP configuration (<strong>${verified.host}:${verified.port}</strong>, TLS: ${verified.secure ? 'yes' : 'STARTTLS/none'}) is connected and sending mail cleanly.</p>
          </div>`,
        },
      })
      return NextResponse.json({
        ok: true,
        message: `Test email sent cleanly to ${recipient} via ${verified.host}:${verified.port}.`,
        messageId: sent.messageId || null,
      })
    }

    if (body?.action === 'test-sms') {
      const phone = (body.to || (user as { phone?: string }).phone || '').trim()
      if (!phone) {
        return NextResponse.json({ error: 'Enter a phone number (or save one on your user record) to send a test SMS.' }, { status: 400 })
      }
      const res = await sendAdminSms({
        payload,
        to: phone,
        otp: '123456',
        message: 'DU CMS SMS OTP gateway test message (sample code: 123456).',
        overrideSms: body.sms,
      })
      return NextResponse.json({
        ok: true,
        message: `Test SMS dispatched to ${phone} via ${res.deliveredVia}.`,
      })
    }

    return NextResponse.json({ error: 'Unknown action. Expected test-smtp or test-sms.' }, { status: 400 })
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Messaging test failed.' },
      { status: 400 },
    )
  }
}
