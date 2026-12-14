'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import useSWR from 'swr'
import { PageHeading } from '@/components/page-heading'
import { fetcher, type HabitsResponse } from '@/lib/types'
import { cn } from '@/lib/utils'
import { GroupBoard } from './group-board'
import { HabitForm } from './habit-form'
import { HabitRow } from './habit-row'

function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

const monthFmt = new Intl.DateTimeFormat('es-AR', { month: 'long', year: 'numeric' })

export function HabitTracker() {
  const [cursor, setCursor] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const month = monthKey(cursor)
  const [view, setView] = useState<'mine' | 'group'>('mine')
  const { data, isLoading, mutate } = useSWR<HabitsResponse>(`/api/habits?month=${month}`, fetcher)

  const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate()
  const days = Array.from({ length: daysInMonth }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`)
  const checked = new Set((data?.checks ?? []).map((c) => `${c.habitId}:${c.day}`))
  const shift = (n: number) => setCursor((c) => new Date(c.getFullYear(), c.getMonth() + n, 1))

  return (
    <>
      <PageHeading eyebrow="Privados o compartidos, vos elegís" title="Mis Hábitos">
        <div className="flex items-center gap-1 rounded-full border border-border bg-card p-1">
          <button
            type="button"
            onClick={() => shift(-1)}
            className="flex size-8 items-center justify-center rounded-full hover:bg-muted"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            <span className="sr-only">Mes anterior</span>
          </button>
          <p className="min-w-36 text-center text-sm font-medium capitalize" aria-live="polite">
            {monthFmt.format(cursor)}
          </p>
          <button
            type="button"
            onClick={() => shift(1)}
            className="flex size-8 items-center justify-center rounded-full hover:bg-muted"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
            <span className="sr-only">Mes siguiente</span>
          </button>
        </div>
      </PageHeading>

      <div role="tablist" aria-label="Vista de hábitos" className="mb-6 flex w-fit gap-1 rounded-full border border-border bg-card p-1">
        {(
          [
            ['mine', 'Mis hábitos'],
            ['group', 'Grupo y puntos'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={view === key}
            onClick={() => setView(key)}
            className={cn(
              'rounded-full px-4 py-1.5 text-sm font-medium transition',
              view === key ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {view === 'group' ? (
        <GroupBoard month={month} />
      ) : (
      <div className="flex flex-col gap-6">
        <HabitForm onCreated={() => mutate()} />

        {isLoading && <p className="text-muted-foreground">Cargando tus hábitos…</p>}
        {data && data.habits.length === 0 && (
          <p className="text-pretty leading-relaxed text-muted-foreground">
            Todavía no tenés hábitos. Empezá con uno chiquito: tomar agua, leer 10 minutos, caminar.
          </p>
        )}

        <ul className="flex flex-col gap-4">
          {data?.habits.map((habit) => (
            <li key={habit.id}>
              <HabitRow
                habit={habit}
                days={days}
                isChecked={(day) => checked.has(`${habit.id}:${day}`)}
                data={data}
                mutate={mutate}
              />
            </li>
          ))}
        </ul>
      </div>
      )}
    </>
  )
}
