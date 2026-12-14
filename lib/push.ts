import * as webpush from 'web-push'
import { eq, inArray, ne } from 'drizzle-orm'
import { db } from '@/lib/db'
import { pushSubscriptions, user } from '@/lib/db/schema'

export type PushPayload = { title: string; body: string; url?: string; tag?: string }

const TIME_ZONE = 'America/Argentina/Buenos_Aires'

let configured = false

export function pushConfigured() {
  const publicKey = process.env.VAPID_PUBLIC_KEY
  const privateKey = process.env.VAPID_PRIVATE_KEY
  if (!publicKey || !privateKey) return false
  if (!configured) {
    const site = process.env.VERCEL_PROJECT_PRODUCTION_URL
    webpush.setVapidDetails(site ? `https://${site}` : 'mailto:hola@nuestro2027.app', publicKey, privateKey)
    configured = true
  }
  return true
}

export async function sendPush(userIds: string[], payload: PushPayload) {
  if (userIds.length === 0 || !pushConfigured()) return 0
  const subs = await db.select().from(pushSubscriptions).where(inArray(pushSubscriptions.userId, userIds))
  const body = JSON.stringify(payload)
  const results = await Promise.all(
    subs.map(async (s) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, body, {
          TTL: 60 * 60 * 12,
        })
        return true
      } catch (err) {
        const status = (err as { statusCode?: number }).statusCode
        if (status === 404 || status === 410) {
          await db.delete(pushSubscriptions).where(eq(pushSubscriptions.endpoint, s.endpoint))
        } else {
          console.error('Push delivery failed', status)
        }
        return false
      }
    }),
  )
  return results.filter(Boolean).length
}

export async function notifyOthers(actorId: string, build: (actorName: string) => PushPayload) {
  try {
    const members = await db.select({ id: user.id, name: user.name }).from(user)
    const actor = members.find((m) => m.id === actorId)?.name ?? 'Alguien'
    const others = members.filter((m) => m.id !== actorId).map((m) => m.id)
    await sendPush(others, build(actor))
  } catch (err) {
    console.error('notifyOthers failed', err)
  }
}

export async function notifyUser(actorId: string, targetId: string, build: (actorName: string) => PushPayload) {
  if (actorId === targetId) return
  try {
    const [actor] = await db.select({ name: user.name }).from(user).where(eq(user.id, actorId))
    await sendPush([targetId], build(actor?.name ?? 'Alguien'))
  } catch (err) {
    console.error('notifyUser failed', err)
  }
}

export async function allMemberIds(exceptId?: string) {
  const rows = await db
    .select({ id: user.id })
    .from(user)
    .where(exceptId ? ne(user.id, exceptId) : undefined)
  return rows.map((r) => r.id)
}

export function argentinaDay(offsetDays = 0) {
  const d = new Date(Date.now() + offsetDays * 86_400_000)
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
}

export function snippet(text: string, max = 90) {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean
}

export function cronAuthorized(request: Request) {
  const secret = process.env.CRON_SECRET
  return Boolean(secret) && request.headers.get('authorization') === `Bearer ${secret}`
}
