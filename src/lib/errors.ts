/**
 * Application error hierarchy. `message` is internal (English, for logs);
 * `userMessage` is safe to show customers (Vietnamese).
 */

export type ErrorCode =
  'VALIDATION' | 'NOT_FOUND' | 'RATE_LIMITED' | 'CONFLICT' | 'EXTERNAL' | 'INTERNAL'

export const DEFAULT_USER_MESSAGE = 'Có lỗi xảy ra, vui lòng thử lại hoặc nhắn Zalo cho shop.'

export type FieldErrors = Record<string, string[]>

export class AppError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message: string,
    public readonly userMessage: string = DEFAULT_USER_MESSAGE,
    cause?: unknown,
  ) {
    super(message, { cause })
    this.name = new.target.name
  }
}

export class NotFoundError extends AppError {
  constructor(message: string, userMessage = 'Không tìm thấy nội dung bạn cần.', cause?: unknown) {
    super('NOT_FOUND', message, userMessage, cause)
  }
}

export class ValidationError extends AppError {
  constructor(
    message: string,
    public readonly fieldErrors: FieldErrors = {},
    userMessage = 'Vui lòng kiểm tra lại thông tin đã nhập.',
    cause?: unknown,
  ) {
    super('VALIDATION', message, userMessage, cause)
  }
}

export class RateLimitedError extends AppError {
  constructor(
    message: string,
    public readonly retryAfterSeconds?: number,
    userMessage = 'Bạn thao tác hơi nhanh, vui lòng thử lại sau ít phút.',
  ) {
    super('RATE_LIMITED', message, userMessage)
  }
}

export class ConflictError extends AppError {
  constructor(message: string, userMessage = DEFAULT_USER_MESSAGE, cause?: unknown) {
    super('CONFLICT', message, userMessage, cause)
  }
}

/** A third-party call failed (Telegram, R2, AI…). */
export class ExternalServiceError extends AppError {
  constructor(
    public readonly service: string,
    message: string,
    cause?: unknown,
    userMessage = DEFAULT_USER_MESSAGE,
  ) {
    super('EXTERNAL', `[${service}] ${message}`, userMessage, cause)
  }
}

export const isAppError = (e: unknown): e is AppError => e instanceof AppError
