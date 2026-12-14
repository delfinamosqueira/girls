'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { createEntry } from '@/app/actions/journal'
import { cn } from '@/lib/utils'
import { localToday, MOODS, type MoodKey } from '@/lib/types'

const fieldClass =
  'rounded-lg border border-input bg-background px-3 outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-ring/40'

export function EntryForm({ onSaved }: { onSaved: () => void }) {
  const [day, setDay] = useState(localToday)
  const [mood, setMood] = useState<MoodKey | null>(null)
  const [body, setBody] = useState('')
  const [share, setShare] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!body.trim()) return
    startTransition(async () => {
      const res = await createEntry({ day, mood, body, share })
      if ('error' in res && res.error) return setError(res.error)
      setError(null)
      setBody('')
      setMood(null)
      setShare(false)
      onSaved()
    })
  }

  return (
    <form onSubmit={submit} className="paper flex flex-col gap-4 rounded-2xl p-4 md:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="entry-day" className="text-sm font-medium">
            Fecha
          </label>
          <input
            id="entry-day"
            type="date"
            value={day}
            onChange={(e) => setDay(e.target.value)}
            required
            className={cn(fieldClass, 'h-10')}
          />
        </div>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">¿Cómo te sentís?</legend>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(MOODS) as MoodKey[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={mood === key}
              onClick={() => setMood(mood === key ? null : key)}
              className={cn(
                'rounded-full border px-3 py-1.5 text-sm transition',
                mood === key ? 'border-transparent bg-lavender/60 text-lavender-ink' : 'border-border bg-card hover:bg-muted',
              )}
            >
              {MOODS[key]}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="entry-body" className="text-sm font-medium">
          Pensamientos, reflexiones, lo que quieras
        </label>
        <textarea
          id="entry-body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          maxLength={5000}
          rows={5}
          placeholder="Escribí lo que tengas en mente…"
          className={cn(fieldClass, 'resize-y py-2 font-serif text-lg leading-relaxed')}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={share}
            onChange={(e) => setShare(e.target.checked)}
            className="size-4 accent-[var(--sage-ink)]"
          />
          Compartir también en el muro
        </label>
        <Button type="submit" disabled={pending || !body.trim()} className="rounded-full px-5">
          {pending ? 'Guardando…' : 'Guardar entrada'}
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
