'use client'

import { Lock, Trash2, Users } from 'lucide-react'
import { useTransition } from 'react'
import { deleteEntry, setEntryShared } from '@/app/actions/journal'
import { cn } from '@/lib/utils'
import { MOODS, parseDay, type JournalEntry } from '@/lib/types'

const dayFmt = new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })

export function EntryCard({ entry, onChange }: { entry: JournalEntry; onChange: () => void }) {
  const [pending, startTransition] = useTransition()
  const shared = entry.sharedPostId !== null

  const run = (fn: () => Promise<unknown>) =>
    startTransition(async () => {
      await fn()
      onChange()
    })

  return (
    <article className="paper flex flex-col gap-3 rounded-2xl p-4 md:p-5">
      <header className="flex flex-wrap items-center gap-2">
        <h2 className="flex-1 font-serif text-base font-semibold capitalize">
          <time dateTime={entry.day}>{dayFmt.format(parseDay(entry.day))}</time>
        </h2>
        {entry.mood && MOODS[entry.mood] && (
          <span className="rounded-full bg-lavender/35 px-3 py-1 text-xs font-medium text-lavender-ink">
            {MOODS[entry.mood]}
          </span>
        )}
      </header>

      <p className="whitespace-pre-wrap text-pretty wrap-anywhere font-serif text-lg leading-relaxed">{entry.body}</p>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        <button
          type="button"
          disabled={pending}
          aria-pressed={shared}
          onClick={() => run(() => setEntryShared(entry.id, !shared))}
          className={cn(
            'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition disabled:opacity-60',
            shared ? 'bg-sage/30 text-sage-ink hover:bg-sage/45' : 'bg-muted text-muted-foreground hover:text-foreground',
          )}
        >
          {shared ? <Users className="size-4" aria-hidden="true" /> : <Lock className="size-4" aria-hidden="true" />}
          {shared ? 'Compartida en el muro' : 'Privada'}
          <span className="sr-only">{shared ? '. Tocá para hacerla privada' : '. Tocá para compartirla'}</span>
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => confirm('¿Borrar esta entrada?') && run(() => deleteEntry(entry.id))}
          className="flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Trash2 className="size-4" aria-hidden="true" />
          <span className="sr-only">Borrar entrada</span>
        </button>
      </footer>
    </article>
  )
}
