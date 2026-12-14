// Phone photos are often larger than the 4 MB upload limit, so shrink and re-encode them in the browser.
export async function resizeImage(file: File, maxSide: number): Promise<File> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
  if (!blob) throw new Error('Encoding failed')
  return new File([blob], 'photo.jpg', { type: 'image/jpeg' })
}

export function fileSrc(pathname: string) {
  return `/api/file?pathname=${encodeURIComponent(pathname)}`
}
