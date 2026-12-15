import pino from 'pino'

import { env } from './env'

/**
 * JSON logger. Use `logger.child({ requestId })` to tag a request's logs.
 * Never log full phone numbers or addresses at info level: use maskPhone / maskAddress.
 */
export const logger = pino({
  level: env.LOG_LEVEL ?? (process.env.NODE_ENV === 'production' ? 'info' : 'debug'),
  base: { app: 'flower-shop' },
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: {
    paths: [
      'password',
      '*.password',
      'customerPhone',
      '*.customerPhone',
      'recipientPhone',
      '*.recipientPhone',
      'address',
      '*.address',
      'req.headers.authorization',
      'req.headers.cookie',
    ],
    censor: '[redacted]',
  },
})

export type Logger = typeof logger

/** "0901234567" → "090****567" */
export function maskPhone(phone: string | null | undefined): string {
  if (!phone) return ''
  const digits = phone.replace(/\D/g, '')
  if (digits.length < 7) return '*'.repeat(digits.length)
  return `${digits.slice(0, 3)}${'*'.repeat(digits.length - 6)}${digits.slice(-3)}`
}

/** Keep only the last comma-separated part (usually the district): "12 Lê Lợi, Quận 1" → "…, Quận 1" */
export function maskAddress(address: string | null | undefined): string {
  if (!address) return ''
  const parts = address.split(',').map((p) => p.trim())
  return parts.length > 1 ? `…, ${parts[parts.length - 1]}` : '…'
}
