'use server'

import { and, eq } from 'drizzle-orm'
import { after } from 'next/server'
import { db } from '@/lib/db'
import { notifyOthers, notifyUser } from '@/lib/push'
import { meetups, meetupVotes } from '@/lib/db/schema'
import { requireUserId } from '@/lib/session'
import { DAY_RE, VOTE_STATUS } from '@/lib/types'

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

function optionalText(value: unknown, max: number) {
  if (typeof value !== 'string') return null
  const text = value.trim()
  return text ? text.slice(0, max) : null
}

export async function createMeetup(input: {
  title: string
  place: string
  notes: string
  day: string
  time: string
}) {
  const userId = await requireUserId()
  const title = optionalText(input.title, 120)
  if (!title) return { error: 'Ponele un nombre al plan.' }
  if (typeof input.day !== 'string' || !DAY_RE.test(input.day)) return { error: 'Elegí una fecha.' }
  const time = typeof input.time === 'string' && TIME_RE.test(input.time) ? input.time : null

  await db.insert(meetups).values({
    userId,
    title,
    place: optionalText(input.place, 160),
    notes: optionalText(input.notes, 800),
    day: input.day,
    time,
  })
  const [, m, d] = input.day.split('-')
  after(() =>
    notifyOthers(userId, (name) => ({
      title: `${name} propuso una juntada`,
      body: `${title} · ${d}/${m}${time ? ` ${time} hs` : ''}`,
      url: '/juntadas',
    })),
  )
  return { ok: true }
}

export async function voteMeetup(meetupId: number, status: string, altDay: string | null) {
  const userId = await requireUserId()
  if (!Number.isInteger(meetupId) || !(status in VOTE_STATUS)) return { error: 'Inválido' }
  if (status === 'other' && (typeof altDay !== 'string' || !DAY_RE.test(altDay))) {
    return { error: 'Elegí la fecha que proponés.' }
  }

  const [meetup] = await db
    .select({ userId: meetups.userId, title: meetups.title })
    .from(meetups)
    .where(eq(meetups.id, meetupId))
  if (!meetup) return { error: 'Esa juntada ya no existe.' }
  if (meetup.userId === userId) return { error: 'Sos quien la propuso.' }

  const values = { meetupId, userId, status, altDay: status === 'other' ? altDay : null }
  await db
    .insert(meetupVotes)
    .values(values)
    .onConflictDoUpdate({
      target: [meetupVotes.meetupId, meetupVotes.userId],
      set: { status: values.status, altDay: values.altDay },
    })
  const answer = status === 'yes' ? 'se suma a' : status === 'other' ? 'propuso otra fecha para' : 'respondió'
  after(() =>
    notifyUser(userId, meetup.userId, (name) => ({
      title: `${name} ${answer} tu juntada`,
      body: meetup.title,
      url: '/juntadas',
    })),
  )
  return { ok: true }
}

export async function adoptDate(meetupId: number, day: string) {
  const userId = await requireUserId()
  if (!Number.isInteger(meetupId) || typeof day !== 'string' || !DAY_RE.test(day)) return { error: 'Inválido' }
  const updated = await db
    .update(meetups)
    .set({ day })
    .where(and(eq(meetups.id, meetupId), eq(meetups.userId, userId)))
    .returning({ id: meetups.id })
  if (updated.length) await db.delete(meetupVotes).where(eq(meetupVotes.meetupId, meetupId))
  return { ok: true }
}

export async function deleteMeetup(meetupId: number) {
  const userId = await requireUserId()
  if (!Number.isInteger(meetupId)) return { error: 'Inválido' }
  const deleted = await db
    .delete(meetups)
    .where(and(eq(meetups.id, meetupId), eq(meetups.userId, userId)))
    .returning({ id: meetups.id })
  if (deleted.length) await db.delete(meetupVotes).where(eq(meetupVotes.meetupId, meetupId))
  return { ok: true }
}
