import crypto from 'node:crypto'
import nodemailer, { type Transporter } from 'nodemailer'
import type { Payload, SendEmailOptions } from 'payload'

export interface SmtpConfig {
  enabled: boolean
  host: string
  port: number
  secure: boolean
  user: string
  pass: string
  fromAddress: string
  fromName: string
  ignoreTls: boolean
}

export interface SmsConfig {
  enabled: boolean
  provider: 'auto' | 'twilio' | 'webhook'
  twilioAccountSid: string
  twilioAuthToken: string
  twilioFromNumber: string
  webhookUrl: string
  webhookMethod: 'POST' | 'GET'
  webhookAuthHeader: string
  webhookBodyTemplate: string
}

export interface MessagingSettingsSnapshot {
  smtp: SmtpConfig
  sms: SmsConfig
}

const CACHE_TTL_MS = 30_000
let cachedGlobalSettings: { value: Record<string, any> | null; expiresAt: number } | null = null
const transporterCache = new Map<string, Transporter>()

export function clearMessagingConfigCache(): void {
  cachedGlobalSettings = null
  for (const t of transporterCache.values()) {
    try {
      t.close()
    } catch {
      // ignore close errors
    }
  }
  transporterCache.clear()
}

function readEnvSmtp(): SmtpConfig {
  const host = (process.env.SMTP_HOST || '').trim()
  const rawPort = Number(process.env.SMTP_PORT || '587')
  const port = Number.isFinite(rawPort) && rawPort > 0 ? Math.floor(rawPort) : 587
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE.trim().toLowerCase() === 'true'
      : port === 465
  const user = (process.env.SMTP_USER || '').trim()
  const pass = process.env.SMTP_PASS || ''
  const fromAddress = (process.env.SMTP_FROM_ADDRESS || user || 'noreply@du.ac.in').trim()
  const fromName = (process.env.SMTP_FROM_NAME || 'University of Delhi CMS').trim()
  const ignoreTls = (process.env.SMTP_IGNORE_TLS || '').trim().toLowerCase() === 'true'

  return {
    enabled: Boolean(host),
    host,
    port,
    secure,
    user,
    pass,
    fromAddress,
    fromName,
    ignoreTls,
  }
}

function readEnvSms(): SmsConfig {
  const rawProvider = (process.env.SMS_PROVIDER || 'auto').trim().toLowerCase()
  const provider: SmsConfig['provider'] =
    rawProvider === 'twilio' || rawProvider === 'webhook' ? rawProvider : 'auto'
  const rawMethod = (process.env.SMS_WEBHOOK_METHOD || 'POST').trim().toUpperCase()
  const webhookMethod: SmsConfig['webhookMethod'] = rawMethod === 'GET' ? 'GET' : 'POST'

  return {
    enabled: Boolean(
      (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM_NUMBER) ||
        process.env.SMS_WEBHOOK_URL,
    ),
    provider,
    twilioAccountSid: (process.env.TWILIO_ACCOUNT_SID || '').trim(),
    twilioAuthToken: (process.env.TWILIO_AUTH_TOKEN || '').trim(),
    twilioFromNumber: (process.env.TWILIO_FROM_NUMBER || '').trim(),
    webhookUrl: (process.env.SMS_WEBHOOK_URL || '').trim(),
    webhookMethod,
    webhookAuthHeader: (process.env.SMS_WEBHOOK_AUTH_HEADER || '').trim(),
    webhookBodyTemplate: (process.env.SMS_WEBHOOK_BODY_TEMPLATE || '').trim(),
  }
}

async function readSiteSettingsDoc(payload: Payload): Promise<Record<string, any> | null> {
  if (cachedGlobalSettings && Date.now() < cachedGlobalSettings.expiresAt) {
    return cachedGlobalSettings.value
  }
  try {
    const doc = (await payload.findGlobal({
      slug: 'site-settings',
      depth: 0,
      overrideAccess: true,
    })) as Record<string, any> | null
    cachedGlobalSettings = { value: doc ?? null, expiresAt: Date.now() + CACHE_TTL_MS }
    return doc ?? null
  } catch {
    return null
  }
}

function mergeSmtpConfig(siteSmtp: Record<string, any> | undefined, envCfg: SmtpConfig): SmtpConfig {
  if (!siteSmtp?.enabled) return envCfg
  const host = String(siteSmtp.host || envCfg.host || '').trim()
  const rawPort = Number(siteSmtp.port ?? envCfg.port)
  const port = Number.isFinite(rawPort) && rawPort > 0 ? Math.floor(rawPort) : envCfg.port
  const secure = typeof siteSmtp.secure === 'boolean' ? siteSmtp.secure : port === 465
  const user = String(siteSmtp.user || envCfg.user || '').trim()
  const pass = String(siteSmtp.pass || envCfg.pass || '')
  const fromAddress = String(siteSmtp.fromAddress || envCfg.fromAddress || user || 'noreply@du.ac.in').trim()
  const fromName = String(siteSmtp.fromName || envCfg.fromName || 'University of Delhi CMS').trim()
  const ignoreTls = typeof siteSmtp.ignoreTls === 'boolean' ? siteSmtp.ignoreTls : envCfg.ignoreTls

  return {
    enabled: Boolean(host),
    host,
    port,
    secure,
    user,
    pass,
    fromAddress,
    fromName,
    ignoreTls,
  }
}

function mergeSmsConfig(siteSms: Record<string, any> | undefined, envCfg: SmsConfig): SmsConfig {
  if (!siteSms?.enabled) return envCfg
  const rawProvider = String(siteSms.provider || envCfg.provider || 'auto').trim().toLowerCase()
  const provider: SmsConfig['provider'] =
    rawProvider === 'twilio' || rawProvider === 'webhook' ? rawProvider : 'auto'
  const rawMethod = String(siteSms.webhookMethod || envCfg.webhookMethod || 'POST').trim().toUpperCase()
  const webhookMethod: SmsConfig['webhookMethod'] = rawMethod === 'GET' ? 'GET' : 'POST'

  const twilioAccountSid = String(siteSms.twilioAccountSid || envCfg.twilioAccountSid || '').trim()
  const twilioAuthToken = String(siteSms.twilioAuthToken || envCfg.twilioAuthToken || '').trim()
  const twilioFromNumber = String(siteSms.twilioFromNumber || envCfg.twilioFromNumber || '').trim()
  const webhookUrl = String(siteSms.webhookUrl || envCfg.webhookUrl || '').trim()

  return {
    enabled: Boolean((twilioAccountSid && twilioAuthToken && twilioFromNumber) || webhookUrl),
    provider,
    twilioAccountSid,
    twilioAuthToken,
    twilioFromNumber,
    webhookUrl,
    webhookMethod,
    webhookAuthHeader: String(siteSms.webhookAuthHeader || envCfg.webhookAuthHeader || '').trim(),
    webhookBodyTemplate: String(siteSms.webhookBodyTemplate || envCfg.webhookBodyTemplate || '').trim(),
  }
}

export async function resolveMessagingConfig(
  payload: Payload,
  override?: { smtp?: Record<string, any>; sms?: Record<string, any> },
): Promise<MessagingSettingsSnapshot> {
  const envSmtp = readEnvSmtp()
  const envSms = readEnvSms()
  const doc = await readSiteSettingsDoc(payload)

  const smtpBase = mergeSmtpConfig(doc?.smtp, envSmtp)
  const smsBase = mergeSmsConfig(doc?.sms, envSms)

  const smtp = override?.smtp ? mergeSmtpConfig({ enabled: true, ...override.smtp }, smtpBase) : smtpBase
  const sms = override?.sms ? mergeSmsConfig({ enabled: true, ...override.sms }, smsBase) : smsBase

  return { smtp, sms }
}

export function isSmtpConfigured(cfg: SmtpConfig): boolean {
  return Boolean(cfg.host)
}

export function resolveActiveSmsProvider(cfg: SmsConfig): 'twilio' | 'webhook' | null {
  const hasTwilio = Boolean(cfg.twilioAccountSid && cfg.twilioAuthToken && cfg.twilioFromNumber)
  const hasWebhook = Boolean(cfg.webhookUrl)
  if (cfg.provider === 'twilio') return hasTwilio ? 'twilio' : null
  if (cfg.provider === 'webhook') return hasWebhook ? 'webhook' : null
  if (hasTwilio) return 'twilio'
  if (hasWebhook) return 'webhook'
  return null
}

function getTransporter(cfg: SmtpConfig): Transporter {
  const passHash = crypto.createHash('sha256').update(cfg.pass || '').digest('hex').slice(0, 12)
  const cacheKey = `${cfg.host}|${cfg.port}|${cfg.secure}|${cfg.user}|${passHash}|${cfg.ignoreTls}`
  const existing = transporterCache.get(cacheKey)
  if (existing) return existing

  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    ...(cfg.user ? { auth: { user: cfg.user, pass: cfg.pass } } : {}),
    ...(cfg.ignoreTls ? { tls: { rejectUnauthorized: false } } : {}),
    connectionTimeout: 20_000,
    greetingTimeout: 15_000,
    socketTimeout: 15_000,
  })

  if (transporterCache.size >= 8) {
    const firstKey = transporterCache.keys().next().value
    if (firstKey) {
      try {
        transporterCache.get(firstKey)?.close()
      } catch {
        // ignore
      }
      transporterCache.delete(firstKey)
    }
  }
  transporterCache.set(cacheKey, transporter)
  return transporter
}

function formatFrom(from: SendEmailOptions['from'], cfg: SmtpConfig): string {
  if (!from) {
    return cfg.fromName ? `"${cfg.fromName.replace(/"/g, '\\"')}" <${cfg.fromAddress}>` : cfg.fromAddress
  }
  if (typeof from === 'string') return from
  return from.name ? `"${from.name.replace(/"/g, '\\"')}" <${from.address}>` : from.address
}

export async function sendSmtpMail({
  payload,
  message,
  overrideSmtp,
  allowUnconfiguredConsoleFallback = false,
}: {
  payload: Payload
  message: SendEmailOptions
  overrideSmtp?: Record<string, any>
  allowUnconfiguredConsoleFallback?: boolean
}): Promise<{ deliveredVia: 'smtp' | 'console'; messageId?: string }> {
  const { smtp } = await resolveMessagingConfig(payload, overrideSmtp ? { smtp: overrideSmtp } : undefined)

  if (!isSmtpConfigured(smtp)) {
    if (!allowUnconfiguredConsoleFallback) {
      throw new Error('SMTP is not configured. Set SMTP_HOST in .env or enable SMTP overrides in Site Settings.')
    }
    const toLabel = Array.isArray(message.to) ? message.to.map(String).join(', ') : String(message.to || '')
    payload.logger.info(`[smtp:console] SMTP not configured; simulated send to "${toLabel}" — Subject: "${message.subject || ''}"`)
    return { deliveredVia: 'console' }
  }

  if (!message.from && !SIMPLE_EMAIL_RE.test(smtp.fromAddress)) {
    throw new Error(
      `SMTP sender address "${smtp.fromAddress}" is not a valid email address. Fix SMTP_FROM_ADDRESS in .env or the From Address in Site Settings.`,
    )
  }

  const transporter = getTransporter(smtp)
  const mail = { ...message, from: formatFrom(message.from, smtp) }
  let info: { messageId?: string } | undefined
  try {
    info = await transporter.sendMail(mail)
  } catch (err) {
    // Retry once only when the connection itself failed (no message data was sent),
    // so a flaky network cannot cause a duplicate email.
    if (!isConnectionPhaseError(err)) throw err
    payload.logger.warn(`[smtp] connection to ${smtp.host}:${smtp.port} failed (${(err as Error).message}); retrying once`)
    info = await transporter.sendMail(mail)
  }
  return { deliveredVia: 'smtp', messageId: info?.messageId }
}

const SIMPLE_EMAIL_RE = /^[^\s@"<>]+@[^\s@"<>]+\.[^\s@"<>]+$/

// Nodemailer tags every timeout as ETIMEDOUT/'CONN', including a socket timeout after DATA,
// so use timeoutType to retry only failures that happen before any message data is sent.
const SETUP_TIMEOUT_TYPES = new Set(['CONNECT_TIMEOUT', 'GREETING_TIMEOUT', 'UPGRADE_TIMEOUT'])
const UNREACHABLE_RE = /\b(ECONNREFUSED|EHOSTUNREACH|ENETUNREACH|ENOTFOUND|EAI_AGAIN)\b/

function isConnectionPhaseError(err: unknown): boolean {
  const e = err as { code?: string; timeoutType?: string; message?: string } | null
  if (!e) return false
  if (e.code === 'ETIMEDOUT') return Boolean(e.timeoutType && SETUP_TIMEOUT_TYPES.has(e.timeoutType))
  if (e.code === 'EDNS') return true
  if (e.code === 'ESOCKET' || e.code === 'ECONNECTION') return UNREACHABLE_RE.test(String(e.message || ''))
  return false
}

export async function verifySmtpConnection({
  payload,
  overrideSmtp,
}: {
  payload: Payload
  overrideSmtp?: Record<string, any>
}): Promise<{ host: string; port: number; secure: boolean }> {
  const { smtp } = await resolveMessagingConfig(payload, overrideSmtp ? { smtp: overrideSmtp } : undefined)
  if (!isSmtpConfigured(smtp)) {
    throw new Error('SMTP host is not configured.')
  }
  const transporter = getTransporter(smtp)
  await transporter.verify()
  return { host: smtp.host, port: smtp.port, secure: smtp.secure }
}

function applyTemplate(template: string, vars: Record<string, string>, escapeJson: boolean): string {
  return template.replace(/\{\{(phone|otp|message)\}\}/g, (_match, key: string) => {
    const val = vars[key] ?? ''
    return escapeJson ? JSON.stringify(val).slice(1, -1) : encodeURIComponent(val)
  })
}

export async function sendAdminSms({
  payload,
  to,
  otp,
  message,
  overrideSms,
}: {
  payload: Payload
  to: string
  otp: string
  message: string
  overrideSms?: Record<string, any>
}): Promise<{ deliveredVia: 'twilio' | 'webhook' | 'console'; providerId?: string }> {
  const phone = to.trim()
  if (!phone) {
    throw new Error('Destination phone number is required for SMS delivery.')
  }

  const { sms } = await resolveMessagingConfig(payload, overrideSms ? { sms: overrideSms } : undefined)
  const active = resolveActiveSmsProvider(sms)

  if (!active) {
    if (process.env.SMS_DEV_CONSOLE === 'true') {
      payload.logger.info(`[sms:console] Simulated SMS to ${phone}: ${message}`)
      return { deliveredVia: 'console' }
    }
    throw new Error(
      'SMS gateway is not configured. Configure Twilio or HTTP SMS Webhook in Site Settings or .env, or choose Email verification.',
    )
  }

  if (active === 'twilio') {
    const url = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sms.twilioAccountSid)}/Messages.json`
    const auth = Buffer.from(`${sms.twilioAccountSid}:${sms.twilioAuthToken}`).toString('base64')
    const form = new URLSearchParams({
      To: phone,
      From: sms.twilioFromNumber,
      Body: message,
    })

    const res = await fetch(url, {
      method: 'POST',
      signal: AbortSignal.timeout(12_000),
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: form.toString(),
    })

    if (!res.ok) {
      const errText = await res.text().catch(() => res.statusText)
      throw new Error(`Twilio SMS failed (${res.status}): ${errText.slice(0, 220)}`)
    }
    const json = (await res.json().catch(() => ({}))) as { sid?: string }
    return { deliveredVia: 'twilio', providerId: json.sid }
  }

  // Generic HTTP SMS Gateway / Webhook (compatible with MSG91, Fast2SMS, NIC, or custom APIs)
  let parsedUrl: URL
  try {
    parsedUrl = new URL(sms.webhookUrl)
  } catch {
    throw new Error('Configured SMS webhook URL is invalid.')
  }
  if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
    throw new Error('SMS webhook URL must use http:// or https://.')
  }

  const vars = { phone, otp, message }
  const headers: Record<string, string> = {}
  if (sms.webhookAuthHeader) {
    const colonIdx = sms.webhookAuthHeader.indexOf(':')
    if (colonIdx > 0) {
      const headerName = sms.webhookAuthHeader.slice(0, colonIdx).trim()
      const headerVal = sms.webhookAuthHeader.slice(colonIdx + 1).trim()
      if (headerName) headers[headerName] = headerVal
    } else {
      headers.Authorization = sms.webhookAuthHeader
    }
  }

  let targetUrl = sms.webhookUrl
  let body: string | undefined

  if (sms.webhookMethod === 'GET') {
    if (targetUrl.includes('{{')) {
      targetUrl = applyTemplate(targetUrl, vars, false)
    } else {
      const u = new URL(targetUrl)
      u.searchParams.set('to', phone)
      u.searchParams.set('otp', otp)
      u.searchParams.set('message', message)
      targetUrl = u.toString()
    }
  } else {
    headers['Content-Type'] = 'application/json'
    if (sms.webhookBodyTemplate) {
      body = applyTemplate(sms.webhookBodyTemplate, vars, true)
    } else {
      body = JSON.stringify({ to: phone, phone, otp, message })
    }
  }

  const res = await fetch(targetUrl, {
    method: sms.webhookMethod,
    signal: AbortSignal.timeout(12_000),
    headers,
    ...(body !== undefined ? { body } : {}),
  })

  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText)
    throw new Error(`SMS webhook failed (${res.status}): ${errText.slice(0, 220)}`)
  }
  return { deliveredVia: 'webhook' }
}
