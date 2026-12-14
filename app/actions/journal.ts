'use server'

import { and, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { comments, journalEntries, posts, reactions } from '@/lib/db/schema'
import { requireUserId } from '@/lib/session'
import { DAY_RE, MOODS } from '@/lib/types'

async function removePost(postId: number, userId: string) {
  const deleted = await db
    .delete(posts)
    .where(and(eq(posts.id, postId), eq(posts.userId, userId)))
    .returning({ id: posts.id })
  if (deleted.length) {
    await db.delete(reactions).where(eq(reactions.postId, postId))
    await db.delete(comments).where(eq(comments.postId, postId))
  }
}

export async function createEntry(input: { day: string; mood: string | null; body: string; share: boolean }) {
  const userId = await requireUserId()
  const body = typeof input.body === 'string' ? input.body.trim() : ''
  const mood = input.mood && input.mood in MOODS ? input.mood : null
  if (!body || body.length > 5000) return { error: 'Escribí algo (hasta 5000 caracteres).' }
  if (typeof input.day !== 'string' || !DAY_RE.test(input.day)) return { error: 'Elegí una fecha válida.' }

  let sharedPostId: number | null = null
  if (input.share === true) {
    const [post] = await db
      .insert(posts)
      .values({ userId, kind: 'reflection', body: body.slice(0, 2000) })
      .returning({ id: posts.id })
    sharedPostId = post.id
  }
  await db.insert(journalEntries).values({ userId, day: input.day, mood, body, sharedPostId })
  return { ok: true }
}

export async function setEntryShared(entryId: number, share: boolean) {
  const userId = await requireUserId()
  if (!Number.isInteger(entryId)) return { error: 'Inválido' }
  const [entry] = await db
    .select()
    .from(journalEntries)
    .where(and(eq(journalEntries.id, entryId), eq(journalEntries.userId, userId)))
  if (!entry) return { error: 'No encontramos esa entrada.' }

  if (share && !entry.sharedPostId) {
    const [post] = await db
      .insert(posts)
      .values({ userId, kind: 'reflection', body: entry.body.slice(0, 2000) })
      .returning({ id: posts.id })
    await db.update(journalEntries).set({ sharedPostId: post.id }).where(eq(journalEntries.id, entry.id))
  } else if (!share && entry.sharedPostId) {
    await removePost(entry.sharedPostId, userId)
    await db.update(journalEntries).set({ sharedPostId: null }).where(eq(journalEntries.id, entry.id))
  }
  return { ok: true }
}

export async function deleteEntry(entryId: number) {
  const userId = await requireUserId()
  if (!Number.isInteger(entryId)) return { error: 'Inválido' }
  const [entry] = await db
    .delete(journalEntries)
    .where(and(eq(journalEntries.id, entryId), eq(journalEntries.userId, userId)))
    .returning({ sharedPostId: journalEntries.sharedPostId })
  if (entry?.sharedPostId) await removePost(entry.sharedPostId, userId)
  return { ok: true }
}
