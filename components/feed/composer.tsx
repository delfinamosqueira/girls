'use client'

import { ImagePlus, Link2, X } from 'lucide-react'
import { useEffect, useRef, useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { MemberAvatar } from '@/components/member-avatar'
import { createPost } from '@/app/actions/feed'
import { resizeImage } from '@/lib/resize-image'
import { cn } from '@/lib/utils'
import { POST_KINDS, type Member, type PostKind } from '@/lib/types'

export function Composer({ me, onPosted }: { me: Member; onPosted: () => void }) {
  const [kind, setKind] = useState<PostKind>('moment')
  const [body, setBody] = useState('')
  const [link, setLink] = useState('')
  const [showLink, setShowLink] = useState(false)
  const [photo, setPhoto] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const fileInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!photo) return setPreview(null)
    const url = URL.createObjectURL(photo)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [photo])

  const canPost = Boolean(body.trim() || link.trim() || photo)

  async function pickPhoto(file: File | undefined) {
    if (!file) return
    try {
      setPhoto(await resizeImage(file, 1600))
      setError(null)
    } catch {
      setError('No pude leer esa foto. Probá con otra.')
    }
  }

  function clearPhoto() {
    setPhoto(null)
    if (fileInput.current) fileInput.current.value = ''
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!canPost) return
    const data = new FormData()
    data.set('kind', kind)
    data.set('body', body)
    data.set('link', link)
    if (photo) data.set('file', photo)
    startTransition(async () => {
      const res = await createPost(data)
      if ('error' in res && res.error) return setError(res.error)
      setError(null)
      setBody('')
      setLink('')
      setShowLink(false)
      clearPhoto()
      onPosted()
    })
  }

  return (
    <form onSubmit={submit} className="paper flex flex-col gap-4 rounded-2xl p-4 md:p-5">
      <div className="flex items-start gap-3">
        <MemberAvatar name={me.name} color={me.color} image={me.image} />
        <div className="flex flex-1 flex-col gap-3">
          <label htmlFor="new-post" className="sr-only">
            Nueva publicación
          </label>
          <textarea
            id="new-post"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={2000}
            rows={3}
            placeholder="Publicá en el muro…"
            className="w-full resize-none rounded-lg border border-input bg-background px-3 py-2 leading-relaxed outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-ring/40"
          />

          {preview && (
            <div className="relative self-start">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt="Foto elegida para la publicación" className="max-h-64 rounded-xl object-cover" />
              <button
                type="button"
                onClick={clearPhoto}
                className="absolute top-2 right-2 flex size-8 items-center justify-center rounded-full bg-card/90 text-foreground shadow-sm hover:bg-card"
              >
                <X className="size-4" aria-hidden="true" />
                <span className="sr-only">Quitar foto</span>
              </button>
            </div>
          )}

          {showLink && (
            <div className="flex flex-col gap-1">
              <label htmlFor="new-post-link" className="text-sm font-medium">
                Link a una canción, video o lo que quieras
              </label>
              <input
                id="new-post-link"
                type="url"
                inputMode="url"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                maxLength={500}
                placeholder="https://open.spotify.com/…"
                className="h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-ring/40"
              />
            </div>
          )}

          <div className="flex gap-2">
            <input
              ref={fileInput}
              id="new-post-photo"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => pickPhoto(e.target.files?.[0])}
            />
            <label
              htmlFor="new-post-photo"
              className="flex cursor-pointer items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              <ImagePlus className="size-4" aria-hidden="true" />
              {photo ? 'Cambiar foto' : 'Foto'}
            </label>
            <button
              type="button"
              aria-expanded={showLink}
              onClick={() => setShowLink((v) => !v)}
              className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              <Link2 className="size-4" aria-hidden="true" />
              Link
            </button>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="radiogroup" aria-label="Tipo de publicación" className="flex flex-wrap gap-2">
          {(Object.keys(POST_KINDS) as PostKind[]).map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={kind === k}
              onClick={() => setKind(k)}
              className={cn(
                'rounded-full border px-3 py-1.5 text-sm transition',
                kind === k ? 'border-foreground bg-foreground text-background' : 'border-border bg-card hover:bg-muted',
              )}
            >
              {POST_KINDS[k]}
            </button>
          ))}
        </div>
        <Button type="submit" disabled={pending || !canPost} className="rounded-full px-5">
          {pending ? 'Publicando…' : 'Publicar'}
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-rose-ink">
          {error}
        </p>
      )}
    </form>
  )
}
