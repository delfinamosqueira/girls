import 'server-only'
import { createHash } from 'node:crypto'
import { del, put } from '@vercel/blob'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_BYTES = 4 * 1024 * 1024
const MEMBER_PATH_RE = /^users\/[a-f0-9]{64}\/[a-zA-Z0-9_-][a-zA-Z0-9._-]{0,149}$/

export function ownerPrefix(userId: string) {
  return `users/${createHash('sha256').update(userId).digest('hex')}/`
}

export function isMemberPath(pathname: unknown): pathname is string {
  return typeof pathname === 'string' && MEMBER_PATH_RE.test(pathname)
}

export function ownsPath(userId: string, pathname: unknown): pathname is string {
  return isMemberPath(pathname) && pathname.startsWith(ownerPrefix(userId))
}

export async function uploadImage(userId: string, file: FormDataEntryValue | null, name: 'post' | 'avatar') {
  if (!(file instanceof File) || file.size === 0 || file.size > MAX_BYTES || !ALLOWED_TYPES.includes(file.type)) {
    return null
  }
  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
  const blob = await put(`${ownerPrefix(userId)}${name}.${ext}`, file, {
    access: 'private',
    contentType: file.type,
    addRandomSuffix: true,
    allowOverwrite: false,
  })
  return blob.pathname
}

export async function removeImage(userId: string, pathname: string | null | undefined) {
  if (!ownsPath(userId, pathname)) return
  try {
    await del(pathname)
  } catch (error) {
    console.error('Blob delete failed:', error)
  }
}
