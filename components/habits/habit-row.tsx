'use client'

import { Lock, Trash2, Users } from 'lucide-react'
import type { KeyedMutator } from 'swr'
import { deleteHabit, setHabitShared, toggleHabitDay } from '@/app/actions/habits'
import { scoreHabit } from '@/lib/points'
import { localToday } from '@/lib/types'
import { pastel } from '@/lib/colors'
import { cn } from '@/lib/utils'
import type { Habit, HabitsResponse } from '@/lib/types'

const dayFmt = new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })

export function HabitRow({
  habit,
  days,
  isChecked,
  data,
  mutate,
}: {
  habit: Habit
  days: string[]
  isChecked: (day: string) => boolean
  data: HabitsResponse
  mutate: KeyedMutator<HabitsResponse>
}) {
  const tone = pastel(habit.color)
  const done = days.filter(isChecked).length
  const progress = Math.min(100, Math.round((done / habit.monthlyGoal) * 100))
  const today = localToday()

  function toggle(day: string) {
    const was = isChecked(day)
    const checks = was
      ? data.checks.filter((c) => !(c.habitId === habit.id && c.day === day))
      : [...data.checks, { habitId: habit.id, day }]
    mutate(
      async () => {
        await toggleHabitDay(habit.id, day)
        return undefined
      },
      { optimisticData: { ...data, checks }, populateCache: false, revalidate: true, rollbackOnError: true },
    )
  }

  return (
    <section aria-labelledby={`habit-${habit.id}`} className="paper flex flex-col gap-4 rounded-2xl p-4 md:p-5">
      <div className="flex flex-wrap items-center gap-3">
        <span className={cn('size-3 rounded-full', tone.bg)} aria-hidden="true" />
        <h2 id={`habit-${habit.id}`} className="min-w-0 flex-1 wrap-anywhere font-serif text-lg font-semibold">
          {habit.name}
        </h2>
        <p className="order-last w-full text-sm text-muted-foreground sm:order-none sm:w-auto">
          <span className="font-semibold text-foreground">{done}</span> de {habit.monthlyGoal} días
          <span aria-hidden="true"> · </span>
          <span className="font-semibold text-foreground">{scoreHabit(done, habit.monthlyGoal)}</span> pts
        </p>
        <button
          type="button"
          aria-pressed={habit.shared}
          onClick={() => {
            const next = !habit.shared
            mutate(
              async () => {
                await setHabitShared(habit.id, next)
                return undefined
              },
              {
                optimisticData: {
                  ...data,
                  habits: data.habits.map((h) => (h.id === habit.id ? { ...h, shared: next } : h)),
                },
                populateCache: false,
                revalidate: true,
                rollbackOnError: true,
              },
            )
          }}
          className={cn(
            'flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition',
            habit.shared
              ? 'border-transparent bg-sage text-sage-ink'
              : 'border-border text-muted-foreground hover:bg-muted hover:text-foreground',
          )}
        >
          {habit.shared ? <Users className="size-3.5" aria-hidden="true" /> : <Lock className="size-3.5" aria-hidden="true" />}
          {habit.shared ? 'Compartido' : 'Privado'}
          <span className="sr-only">: tocá para {habit.shared ? 'hacerlo privado' : 'compartirlo con el grupo'}</span>
        </button>
        <button
          type="button"
          onClick={async () => {
            if (!confirm(`¿Borrar "${habit.name}" y todo su registro?`)) return
            await deleteHabit(habit.id)
            mutate()
          }}
          className="flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Trash2 className="size-4" aria-hidden="true" />
          <span className="sr-only">Borrar hábito {habit.name}</span>
        </button>
      </div>

      <div
        role="progressbar"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Progreso de ${habit.name}`}
        className="h-2 overflow-hidden rounded-full bg-muted"
      >
        <div className={cn('h-full rounded-full transition-all', tone.bg)} style={{ width: `${progress}%` }} />
      </div>

      <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-[repeat(16,minmax(0,1fr))]">
        {days.map((day) => {
          const on = isChecked(day)
          const n = Number(day.slice(8))
          const future = day > today
          return (
            <button
              key={day}
              type="button"
              disabled={future}
              aria-pressed={on}
              aria-label={`${dayFmt.format(new Date(`${day}T12:00:00`))}${on ? ', hecho' : ''}`}
              onClick={() => toggle(day)}
              className={cn(
                'flex aspect-square items-center justify-center rounded-lg border text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40',
                on ? cn(tone.bg, 'border-transparent text-foreground') : 'border-border bg-background text-muted-foreground hover:bg-muted',
              )}
            >
              {n}
            </button>
          )
        })}
      </div>
    </section>
  )
}
