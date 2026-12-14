'use server'

import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { user } from '@/lib/db/schema'
import { removeImage, uploadImage } from '@/lib/blob'
import { isPastel } from '@/lib/colors'
import { requireUserId } from '@/lib/session'

export async function updateProfile(name: string, color: string) {
  const userId = await requireUserId()
  const cleanName = typeof name === 'string' ? name.trim() : ''
  if (cleanName.length < 1 || cleanName.length > 40) return { error: 'El nombre debe tener entre 1 y 40 letras.' }
  if (!isPastel(color)) return { error: 'Elegí uno de los colores.' }
  await db.update(user).set({ name: cleanName, color, updatedAt: new Date() }).where(eq(user.id, userId))
  revalidatePath('/', 'layout')
  return { ok: true }
}

export async function setAvatar(formData: FormData) {
  const userId = await requireUserId()
  const pathname = await uploadImage(userId, formData.get('file'), 'avatar')
  if (!pathname) return { error: 'Elegí una foto JPG, PNG o WebP de hasta 4 MB.' }

  const [previous] = await db.select({ image: user.image }).from(user).where(eq(user.id, userId))
  await db.update(user).set({ image: pathname, updatedAt: new Date() }).where(eq(user.id, userId))
  await removeImage(userId, previous?.image)
  revalidatePath('/', 'layout')
  return { ok: true, image: pathname }
}

export async function removeAvatar() {
  const userId = await requireUserId()
  const [previous] = await db.select({ image: user.image }).from(user).where(eq(user.id, userId))
  await db.update(user).set({ image: null, updatedAt: new Date() }).where(eq(user.id, userId))
  await removeImage(userId, previous?.image)
  revalidatePath('/', 'layout')
  return { ok: true }
}
