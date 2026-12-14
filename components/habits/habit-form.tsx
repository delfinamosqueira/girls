'use client'

import { Plus } from 'lucide-react'
import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { ColorPicker } from '@/components/color-picker'
import { createHabit } from '@/app/actions/habits'
import type { PastelKey } from '@/lib/colors'

export function HabitForm({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [goal, setGoal] = useState(20)
  const [color, setColor] = useState<PastelKey>('lavender')
  const [shared, setShared] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="gingham-sage flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-sage/60 py-4 font-medium text-sage-ink transition hover:border-sage"
      >
        <Plus className="size-4" aria-hidden="true" />
        Nuevo hábito
      </button>
    )
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        startTransition(async () => {
          const res = await createHabit(name, color, goal, shared)
          if ('error' in res && res.error) return setError(res.error)
          setName('')
          setShared(false)
          setError(null)
          setOpen(false)
          onCreated()
        })
      }}
      className="paper flex flex-col gap-4 rounded-2xl p-4 md:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex flex-1 flex-col gap-1.5">
          <label htmlFor="habit-name" className="text-sm font-medium">
            Hábito
          </label>
          <input
            id="habit-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={60}
            autoFocus
            placeholder="Ej: tomar 2 litros de agua"
            className="h-11 rounded-lg border border-input bg-background px-3 outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-ring/40"
          />
        </div>
        <div className="flex flex-col gap-1.5 sm:w-40">
          <label htmlFor="habit-goal" className="text-sm font-medium">
            Meta del mes (días)
          </label>
          <input
            id="habit-goal"
            type="number"
            min={1}
            max={31}
            value={goal}
            onChange={(e) => setGoal(Number(e.target.value))}
            className="h-11 rounded-lg border border-input bg-background px-3 outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-ring/40"
          />
        </div>
      </div>
      <ColorPicker label="Color" value={color} onChange={setColor} />
      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={shared}
          onChange={(e) => setShared(e.target.checked)}
          className="size-4 accent-[var(--color-accent)]"
        />
        Compartir con el grupo (las demás ven el nombre y tu progreso)
      </label>
      {error && (
        <p role="alert" className="text-sm text-rose-ink">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="rounded-full">
          Cancelar
        </Button>
        <Button type="submit" disabled={pending} className="rounded-full px-5">
          {pending ? 'Guardando…' : 'Guardar hábito'}
        </Button>
      </div>
    </form>
  )
}
