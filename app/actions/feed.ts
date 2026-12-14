'use server'

import { and, eq } from 'drizzle-orm'
import { after } from 'next/server'
import { db } from '@/lib/db'
import { notifyOthers, notifyUser, snippet } from '@/lib/push'
import { comments, posts, reactions } from '@/lib/db/schema'
import { removeImage, uploadImage } from '@/lib/blob'
import { requireUserId } from '@/lib/session'
import { POST_KINDS, REACTIONS } from '@/lib/types'

function cleanText(value: unknown, max: number) {
  if (typeof value !== 'string') return null
  const text = value.trim()
  return text.length > 0 && text.length <= max ? text : null
}

function cleanLink(value: FormDataEntryValue | null) {
  if (typeof value !== 'string' || !value.trim()) return { url: null }
  try {
    const url = new URL(value.trim())
    if (url.protocol !== 'https:' || url.href.length > 500) return { invalid: true }
    return { url: url.href }
  } catch {
    return { invalid: true }
  }
}

export async function createPost(formData: FormData) {
  const userId = await requireUserId()
  const rawKind = formData.get('kind')
  const kind = typeof rawKind === 'string' && rawKind in POST_KINDS ? rawKind : 'moment'

  const rawBody = formData.get('body')
  const body = typeof rawBody === 'string' ? rawBody.trim() : ''
  if (body.length > 2000) return { error: 'El texto es demasiado largo.' }

  const link = cleanLink(formData.get('link'))
  if ('invalid' in link) return { error: 'El link tiene que empezar con https://' }

  const file = formData.get('file')
  const hasFile = file instanceof File && file.size > 0
  if (!body && !link.url && !hasFile) return { error: 'Escribí algo, sumá una foto o un link.' }

  let imagePath: string | null = null
  if (hasFile) {
    imagePath = await uploadImage(userId, file, 'post')
    if (!imagePath) return { error: 'Elegí una foto JPG, PNG o WebP de hasta 4 MB.' }
  }

  await db.insert(posts).values({ userId, kind, body, imagePath, linkUrl: link.url })
  after(() =>
    notifyOthers(userId, (name) => ({
      title: `${name} publicó en el muro`,
      body: body ? snippet(body) : imagePath ? 'Compartió una foto' : 'Compartió un link',
      url: '/',
      tag: 'feed',
    })),
  )
  return { ok: true }
}

export async function deletePost(postId: number) {
  const userId = await requireUserId()
  if (!Number.isInteger(postId)) return { error: 'Inválido' }
  const deleted = await db
    .delete(posts)
    .where(and(eq(posts.id, postId), eq(posts.userId, userId)))
    .returning({ id: posts.id, imagePath: posts.imagePath })
  if (deleted.length) {
    await removeImage(userId, deleted[0].imagePath)
    await db.delete(reactions).where(eq(reactions.postId, postId))
    await db.delete(comments).where(eq(comments.postId, postId))
  }
  return { ok: true }
}

export async function toggleReaction(postId: number, emoji: string) {
  const userId = await requireUserId()
  if (!Number.isInteger(postId) || !(emoji in REACTIONS)) return { error: 'Inválido' }
  const where = and(eq(reactions.postId, postId), eq(reactions.userId, userId), eq(reactions.emoji, emoji))
  const removed = await db.delete(reactions).where(where).returning({ postId: reactions.postId })
  if (!removed.length) {
    const [exists] = await db.select({ id: posts.id }).from(posts).where(eq(posts.id, postId))
    if (exists) await db.insert(reactions).values({ postId, userId, emoji }).onConflictDoNothing()
  }
  return { ok: true }
}

export async function addComment(postId: number, body: string) {
  const userId = await requireUserId()
  const text = cleanText(body, 600)
  if (!Number.isInteger(postId) || !text) return { error: 'Escribí un comentario.' }
  const [exists] = await db.select({ id: posts.id, userId: posts.userId }).from(posts).where(eq(posts.id, postId))
  if (!exists) return { error: 'La publicación ya no existe.' }
  await db.insert(comments).values({ postId, userId, body: text })
  after(() =>
    notifyUser(userId, exists.userId, (name) => ({
      title: `${name} comentó tu publicación`,
      body: snippet(text),
      url: '/',
    })),
  )
  return { ok: true }
}

export async function deleteComment(commentId: number) {
  const userId = await requireUserId()
  if (!Number.isInteger(commentId)) return { error: 'Inválido' }
  await db.delete(comments).where(and(eq(comments.id, commentId), eq(comments.userId, userId)))
  return { ok: true }
}
