import { timingSafeEqual } from 'node:crypto'
import { betterAuth } from 'better-auth'
import { APIError, createAuthMiddleware } from 'better-auth/api'
import { pool } from '@/lib/db'
import { isPastel } from '@/lib/colors'

const MAX_MEMBERS = 3

function inviteMatches(provided: string | null | undefined) {
  const expected = process.env.INVITE_CODE
  if (!expected || !provided) return false
  const a = Buffer.from(provided.trim())
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

export const auth = betterAuth({
  database: pool,
  baseURL:
    process.env.BETTER_AUTH_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : process.env.V0_RUNTIME_URL),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  user: {
    additionalFields: {
      color: { type: 'string', required: false, defaultValue: 'sage', input: true },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== '/sign-up/email' && ctx.path !== '/update-user') return
      const color = ctx.body?.color
      if (color !== undefined && !isPastel(color)) {
        throw new APIError('BAD_REQUEST', { message: 'INVALID_COLOR' })
      }
      if (ctx.path !== '/sign-up/email') return
      if (!inviteMatches(ctx.headers?.get('x-invite-code'))) {
        throw new APIError('FORBIDDEN', { message: 'INVALID_INVITE' })
      }
      const { rows } = await pool.query<{ n: number }>('select count(*)::int as n from "user"')
      if ((rows[0]?.n ?? 0) >= MAX_MEMBERS) {
        throw new APIError('FORBIDDEN', { message: 'GROUP_FULL' })
      }
    }),
  },
  trustedOrigins: () => {
    return [
    ...(process.env.NODE_ENV === 'development'
      ? [
          'http://localhost:3000',
          'https://tracker-de-habitos-2027-807cff03b121b90f.v0.build',
          // The proxy rewrites Host to localhost and the workspace exposes no V0_* URL
          // vars, so the exact public preview origin is listed explicitly.
          ...(process.env.V0_RUNTIME_URL ? [process.env.V0_RUNTIME_URL] : []),
          ...(process.env.V0_DEV_APP_URL ? [process.env.V0_DEV_APP_URL] : []),
          ...(process.env.V0_BUILD_URL ? [process.env.V0_BUILD_URL] : []),
          ...(process.env.V0_SANDBOX_URL ? [process.env.V0_SANDBOX_URL] : []),
        ]
      : []),
    ...(process.env.NODE_ENV === 'production'
      ? [
          ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
          ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
            ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
            : []),
        ]
      : []),
    ]
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30,
    updateAge: 60 * 60 * 24,
  },
  ...(process.env.NODE_ENV === 'development'
    ? {
        advanced: {
          // Required by the cross-site v0 preview iframe. Without these
          // attributes, login succeeds but the next request appears signed out.
          defaultCookieAttributes: {
            sameSite: 'none' as const,
            secure: true,
          },
        },
      }
    : {}),
})
