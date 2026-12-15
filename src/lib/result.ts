import { ZodError, z } from 'zod'

import { AppError, DEFAULT_USER_MESSAGE, ValidationError, type FieldErrors } from './errors'
import { logger } from './logger'

/** What Server Actions return. They never throw to the client. */
export type Result<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string; fieldErrors?: FieldErrors } }

export type ActionError = Extract<Result<never>, { ok: false }>

export const ok = <T>(data: T): Result<T> => ({ ok: true, data })

export const fail = (code: string, message: string, fieldErrors?: FieldErrors): ActionError => ({
  ok: false,
  error: fieldErrors ? { code, message, fieldErrors } : { code, message },
})

/**
 * Map any thrown value to a safe ActionError. Known errors keep their code and
 * Vietnamese user message; anything unexpected is logged and hidden.
 */
export function toActionError(e: unknown, context: Record<string, unknown> = {}): ActionError {
  if (e instanceof ZodError) {
    const validation = new ValidationError('Input validation failed', zodFieldErrors(e))
    return fail(validation.code, validation.userMessage, validation.fieldErrors)
  }

  if (e instanceof ValidationError) {
    return fail(e.code, e.userMessage, e.fieldErrors)
  }

  if (e instanceof AppError) {
    const level = e.code === 'EXTERNAL' || e.code === 'INTERNAL' ? 'error' : 'warn'
    logger[level]({ err: e, code: e.code, ...context }, e.message)
    return fail(e.code, e.userMessage)
  }

  logger.error({ err: e, code: 'INTERNAL', ...context }, 'Unexpected error in action')
  return fail('INTERNAL', DEFAULT_USER_MESSAGE)
}

function zodFieldErrors(e: ZodError): FieldErrors {
  const { fieldErrors } = z.flattenError(e)
  return Object.fromEntries(
    Object.entries(fieldErrors as Record<string, string[] | undefined>).filter(
      (entry): entry is [string, string[]] => Array.isArray(entry[1]) && entry[1].length > 0,
    ),
  )
}
