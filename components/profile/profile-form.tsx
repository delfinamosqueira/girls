'use client'

import { Camera } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { ColorPicker } from '@/components/color-picker'
import { MemberAvatar } from '@/components/member-avatar'
import { Button } from '@/components/ui/button'
import { removeAvatar, setAvatar, updateProfile } from '@/app/actions/profile'
import type { PastelKey } from '@/lib/colors'
import { resizeImage } from '@/lib/resize-image'

export function ProfileForm({
  initialName,
  initialColor,
  initialImage,
}: {
  initialName: string
  initialColor: PastelKey
  initialImage: string | null
}) {
  const router = useRouter()
  const [name, setName] = useState(initialName)
  const [color, setColor] = useState<PastelKey>(initialColor)
  const [image, setImage] = useState(initialImage)
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null)
  const [saving, startSaving] = useTransition()
  const [uploading, startUploading] = useTransition()

  function onPhoto(file: File | undefined) {
    if (!file) return
    startUploading(async () => {
      try {
        const data = new FormData()
        data.set('file', await resizeImage(file, 512))
        const res = await setAvatar(data)
        if ('error' in res && res.error) return setMessage({ tone: 'error', text: res.error })
        if ('image' in res && res.image) setImage(res.image)
        setMessage({ tone: 'ok', text: '¡Foto actualizada!' })
        router.refresh()
      } catch {
        setMessage({ tone: 'error', text: 'No pude subir esa foto. Probá con otra.' })
      }
    })
  }

  function onRemove() {
    startUploading(async () => {
      await removeAvatar()
      setImage(null)
      setMessage({ tone: 'ok', text: 'Quitaste tu foto.' })
      router.refresh()
    })
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    startSaving(async () => {
      const res = await updateProfile(name, color)
      if ('error' in res && res.error) return setMessage({ tone: 'error', text: res.error })
      setMessage({ tone: 'ok', text: '¡Perfil guardado!' })
      router.refresh()
    })
  }

  return (
    <div className="paper flex flex-col gap-6 rounded-2xl p-5 md:p-6">
      <section aria-labelledby="photo-heading" className="flex flex-col items-center gap-4 text-center">
        <h2 id="photo-heading" className="sr-only">
          Foto de perfil
        </h2>
        <MemberAvatar name={name || initialName} color={color} image={image} size="lg" className="border-4" />
        <div className="flex flex-wrap justify-center gap-2">
          <input
            id="avatar-input"
            type="file"
            accept="image/*"
            className="sr-only"
            disabled={uploading}
            onChange={(e) => {
              onPhoto(e.target.files?.[0])
              e.target.value = ''
            }}
          />
          <label
            htmlFor="avatar-input"
            className="flex cursor-pointer items-center gap-2 rounded-full bg-sage/35 px-4 py-2 text-sm font-medium text-sage-ink transition hover:bg-sage/50"
          >
            <Camera className="size-4" aria-hidden="true" />
            {uploading ? 'Subiendo…' : image ? 'Cambiar foto' : 'Subir foto'}
          </label>
          {image && (
            <button
              type="button"
              disabled={uploading}
              onClick={onRemove}
              className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              Quitar foto
            </button>
          )}
        </div>
      </section>

      <form onSubmit={onSubmit} className="flex flex-col gap-5 border-t border-border pt-5">
        <div className="flex flex-col gap-2">
          <label htmlFor="profile-name" className="text-sm font-medium">
            Tu nombre
          </label>
          <input
            id="profile-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            required
            className="h-11 rounded-lg border border-input bg-background px-3 outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-ring/40"
          />
        </div>
        <ColorPicker value={color} onChange={setColor} label="Tu color" />
        <Button type="submit" disabled={saving || !name.trim()} className="self-start rounded-full px-6">
          {saving ? 'Guardando…' : 'Guardar cambios'}
        </Button>
      </form>

      {message && (
        <p role={message.tone === 'error' ? 'alert' : 'status'} className={message.tone === 'error' ? 'text-sm text-rose-ink' : 'text-sm text-sage-ink'}>
          {message.text}
        </p>
      )}
    </div>
  )
}
