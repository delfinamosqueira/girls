'use client'

import useSWR from 'swr'
import { fetcher, type JournalResponse } from '@/lib/types'
import { EntryForm } from './entry-form'
import { EntryCard } from './entry-card'

export function JournalView() {
  const { data, error, isLoading, mutate } = useSWR<JournalResponse>('/api/journal', fetcher)

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <EntryForm onSaved={() => mutate()} />

      {isLoading && <p className="text-center text-muted-foreground">Abriendo tu diario…</p>}
      {error && (
        <p role="alert" className="text-center text-rose-ink">
          No pudimos cargar tu diario. Probá recargar la página.
        </p>
      )}

      {data && data.entries.length === 0 && (
        <div className="paper gingham-sage flex flex-col items-center gap-2 rounded-2xl p-8 text-center">
          <p className="font-serif text-xl font-semibold">Primera página en blanco</p>
          <p className="text-pretty leading-relaxed text-muted-foreground">
            Lo que escribas acá es solo tuyo, salvo que elijas compartirlo en el muro.
          </p>
        </div>
      )}

      <ul className="flex flex-col gap-4">
        {data?.entries.map((entry) => (
          <li key={entry.id}>
            <EntryCard entry={entry} onChange={() => mutate()} />
          </li>
        ))}
      </ul>
    </div>
  )
}
