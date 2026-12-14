'use server'

import { and, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { pushSubscriptions } from '@/lib/db/schema'
import { pushConfigured, sendPush } from '@/lib/push'
import { requireUserId } from '@/lib/session'

function validEndpoint(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 1000) return false
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

function validKey(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0 && value.length <= 200 && /^[A-Za-z0-9_\-=+/]+$/.test(value)
}

export async function saveSubscription(sub: { endpoint: string; keys: { p256dh: string; auth: string } }) {
  const userId = await requireUserId()
  if (!validEndpoint(sub?.endpoint) || !validKey(sub?.keys?.p256dh) || !validKey(sub?.keys?.auth)) {
    return { error: 'Suscripción inválida.' }
  }
  await db
    .insert(pushSubscriptions)
    .values({ endpoint: sub.endpoint, userId, p256dh: sub.keys.p256dh, auth: sub.keys.auth })
    .onConflictDoUpdate({
      target: pushSubscriptions.endpoint,
      set: { userId, p256dh: sub.keys.p256dh, auth: sub.keys.auth },
    })
  return { ok: true }
}

export async function removeSubscription(endpoint: string) {
  const userId = await requireUserId()
  if (!validEndpoint(endpoint)) return { error: 'Inválido' }
  await db
    .delete(pushSubscriptions)
    .where(and(eq(pushSubscriptions.endpoint, endpoint), eq(pushSubscriptions.userId, userId)))
  return { ok: true }
}

export async function sendTestPush() {
  const userId = await requireUserId()
  if (!pushConfigured()) return { error: 'Las notificaciones todavía no están configuradas en el servidor.' }
  const sent = await sendPush([userId], {
    title: 'Nuestro 2027',
    body: '¡Listo! Así te van a llegar los avisos.',
    url: '/perfil',
    tag: 'test',
  })
  return sent > 0 ? { ok: true } : { error: 'No encontramos este dispositivo. Probá desactivar y volver a activar.' }
}
