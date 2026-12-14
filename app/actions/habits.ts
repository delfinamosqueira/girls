'use server'

import { and, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { habitChecks, habits } from '@/lib/db/schema'
import { requireUserId } from '@/lib/session'
import { isPastel } from '@/lib/colors'

export async function createHabit(name: string, color: string, monthlyGoal: number, shared = false) {
  const userId = await requireUserId()
  const clean = typeof name === 'string' ? name.trim() : ''
  if (!clean || clean.length > 60) return { error: 'El nombre debe tener entre 1 y 60 letras.' }
  if (!isPastel(color)) return { error: 'Elegí un color.' }
  if (!Number.isInteger(monthlyGoal) || monthlyGoal < 1 || monthlyGoal > 31) {
    return { error: 'La meta tiene que ser de 1 a 31 días.' }
  }
  await db.insert(habits).values({ userId, name: clean, color, monthlyGoal, shared: shared === true })
  return { ok: true }
}

export async function setHabitShared(habitId: number, shared: boolean) {
  const userId = await requireUserId()
  if (!Number.isInteger(habitId) || typeof shared !== 'boolean') return { error: 'Inválido' }
  await db
    .update(habits)
    .set({ shared })
    .where(and(eq(habits.id, habitId), eq(habits.userId, userId)))
  return { ok: true }
}

export async function deleteHabit(habitId: number) {
  const userId = await requireUserId()
  if (!Number.isInteger(habitId)) return { error: 'Inválido' }
  const deleted = await db
    .delete(habits)
    .where(and(eq(habits.id, habitId), eq(habits.userId, userId)))
    .returning({ id: habits.id })
  if (deleted.length) await db.delete(habitChecks).where(eq(habitChecks.habitId, habitId))
  return { ok: true }
}

export async function toggleHabitDay(habitId: number, day: string) {
  const userId = await requireUserId()
  if (!Number.isInteger(habitId) || !/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(Date.parse(day))) {
    return { error: 'Inválido' }
  }
  // Points come from checks, so future days can't be marked. One day of slack covers time zones.
  const latestAllowed = new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  if (day > latestAllowed) return { error: 'Todavía no llegó ese día.' }

  const [owned] = await db
    .select({ id: habits.id })
    .from(habits)
    .where(and(eq(habits.id, habitId), eq(habits.userId, userId)))
  if (!owned) return { error: 'No encontrado' }

  const removed = await db
    .delete(habitChecks)
    .where(and(eq(habitChecks.habitId, habitId), eq(habitChecks.day, day)))
    .returning({ day: habitChecks.day })
  if (!removed.length) {
    await db.insert(habitChecks).values({ habitId, userId, day }).onConflictDoNothing()
  }
  return { ok: true, checked: removed.length === 0 }
}
