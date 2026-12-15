import { NextResponse, type NextRequest } from 'next/server'

/**
 * Logic for src/proxy.ts (Next 16's name for middleware), kept here as a pure factory so
 * it can be unit-tested without env. Keep it thin: no database calls.
 */

export const REQUEST_ID_HEADER = 'x-request-id'

export type ProxyConfig = {
  /** Add `X-Robots-Tag: noindex, nofollow` to every response. */
  noindex: boolean
  /** `user:password`. When set, frontend routes require HTTP Basic Auth (staging). */
  basicAuth?: string
}

/** Paths that Payload owns. They have their own auth and must keep their exact casing. */
const PAYLOAD_PATHS = /^\/(admin|api)(\/|$)/
const SYSTEM_PATHS = /^\/(_next|next)(\/|$)/

const VALID_REQUEST_ID = /^[A-Za-z0-9._-]{8,64}$/

export function getOrCreateRequestId(req: NextRequest): string {
  const incoming = req.headers.get(REQUEST_ID_HEADER)
  return incoming && VALID_REQUEST_ID.test(incoming) ? incoming : crypto.randomUUID()
}

/** Constant-time string comparison (length is not secret here). */
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

export function isBasicAuthValid(header: string | null, expected: string): boolean {
  if (!header?.startsWith('Basic ')) return false
  try {
    return safeEqual(atob(header.slice('Basic '.length).trim()), expected)
  } catch {
    return false
  }
}

export function createProxyHandler(config: ProxyConfig) {
  return function handle(req: NextRequest): NextResponse {
    const { pathname, search } = req.nextUrl
    const requestId = getOrCreateRequestId(req)

    const finish = (res: NextResponse): NextResponse => {
      res.headers.set(REQUEST_ID_HEADER, requestId)
      if (config.noindex) res.headers.set('X-Robots-Tag', 'noindex, nofollow')
      return res
    }

    const isFrontend = !PAYLOAD_PATHS.test(pathname) && !SYSTEM_PATHS.test(pathname)

    // 1. Staging protection (frontend only; /admin and /api use Payload auth).
    if (config.basicAuth && isFrontend) {
      if (!isBasicAuthValid(req.headers.get('authorization'), config.basicAuth)) {
        return finish(
          new NextResponse('Authentication required', {
            status: 401,
            headers: { 'WWW-Authenticate': 'Basic realm="staging", charset="UTF-8"' },
          }),
        )
      }
    }

    // 2. Lowercase URLs (301). Trailing slashes are already 308-redirected by Next.
    if (isFrontend && /[A-Z]/.test(pathname)) {
      const url = req.nextUrl.clone()
      url.pathname = pathname.toLowerCase()
      url.search = search
      return finish(NextResponse.redirect(url, 301))
    }

    // 3. Pass the request id to the app (route handlers, server components, logs).
    const headers = new Headers(req.headers)
    headers.set(REQUEST_ID_HEADER, requestId)
    return finish(NextResponse.next({ request: { headers } }))
  }
}
