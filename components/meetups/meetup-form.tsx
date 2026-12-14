'use client'

import { Plus } from 'lucide-react'
import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { createMeetup } from '@/app/actions/meetups'
import { cn } from '@/lib/utils'
import { localToday } from '@/lib/types'

const fieldClass =
  'h-10 w-full rounded-lg border border-input bg-background px-3 outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-ring/40'

const empty = { title: '', place: '', notes: '', day: '', time: '' }

export function MeetupForm({ onSaved }: { onSaved: () => void }) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(empty)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const set = (key: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} className="self-center rounded-full px-5">
        <Plus className="size-4" aria-hidden="true" />
        Proponer una juntada
      </Button>
    )
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      const res = await createMeetup(form)
      if ('error' in res && res.error) return setError(res.error)
      setError(null)
      setForm(empty)
      setOpen(false)
      onSaved()
    })
  }

  return (
    <form onSubmit={submit} className="paper flex flex-col gap-4 rounded-2xl p-4 md:p-5">
      <h2 className="font-serif text-xl font-semibold">Nueva propuesta</h2>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="m-title" className="text-sm font-medium">
          ¿Qué hacemos?
        </label>
        <input id="m-title" required maxLength={120} value={form.title} onChange={set('title')} placeholder="Merienda, picnic, cine…" className={fieldClass} />
      </div>

      <div className="flex flex-col gap-4 md:flex-row">
        <div className="flex flex-1 flex-col gap-1.5">
          <label htmlFor="m-day" className="text-sm font-medium">
            Fecha
          </label>
          <input id="m-day" type="date" required min={localToday()} value={form.day} onChange={set('day')} className={fieldClass} />
        </div>
        <div className="flex flex-1 flex-col gap-1.5">
          <label htmlFor="m-time" className="text-sm font-medium">
            Hora <span className="font-normal text-muted-foreground">(opcional)</span>
          </label>
          <input id="m-time" type="time" value={form.time} onChange={set('time')} className={fieldClass} />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="m-place" className="text-sm font-medium">
          Lugar <span className="font-normal text-muted-foreground">(opcional)</span>
        </label>
        <input id="m-place" maxLength={160} value={form.place} onChange={set('place')} className={fieldClass} />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="m-notes" className="text-sm font-medium">
          Detalles <span className="font-normal text-muted-foreground">(opcional)</span>
        </label>
        <textarea id="m-notes" rows={3} maxLength={800} value={form.notes} onChange={set('notes')} className={cn(fieldClass, 'h-auto resize-y py-2 leading-relaxed')} />
      </div>

      {error && (
        <p role="alert" className="text-sm text-rose-ink">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" className="rounded-full" onClick={() => setOpen(false)}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending} className="rounded-full px-5">
          {pending ? 'Guardando…' : 'Proponer'}
        </Button>
      </div>
    </form>
  )
}
