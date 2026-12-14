'use client'

import { CalendarDays, Clock, MapPin, Trash2 } from 'lucide-react'
import { useState, useTransition } from 'react'
import { adoptDate, deleteMeetup, voteMeetup } from '@/app/actions/meetups'
import { MemberAvatar } from '@/components/member-avatar'
import { cn } from '@/lib/utils'
import { localToday, parseDay, VOTE_STATUS, type Meetup, type Member, type VoteStatus } from '@/lib/types'

const dayFmt = new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })
const shortFmt = new Intl.DateTimeFormat('es-AR', { weekday: 'short', day: 'numeric', month: 'short' })

const STATUS_STYLE: Record<VoteStatus, string> = {
  yes: 'bg-sage/35 text-sage-ink',
  no: 'bg-rose/50 text-rose-ink',
  other: 'bg-sky/45 text-sky-ink',
}

export function MeetupCard({
  meetup,
  me,
  members,
  confirmed = false,
  onChange,
}: {
  meetup: Meetup
  me: string
  members: Member[]
  confirmed?: boolean
  onChange: () => void
}) {
  const [pending, startTransition] = useTransition()
  const [altDay, setAltDay] = useState('')
  const [error, setError] = useState<string | null>(null)
  const isMine = meetup.userId === me
  const myVote = meetup.votes.find((v) => v.userId === me)
  const author = members.find((m) => m.id === meetup.userId)
  const alternatives = meetup.votes.filter((v) => v.status === 'other' && v.altDay)

  const run = (fn: () => Promise<{ error?: string } | { ok: boolean }>) =>
    startTransition(async () => {
      const res = await fn()
      setError('error' in res && res.error ? res.error : null)
      onChange()
    })

  return (
    <article className={cn('paper flex flex-col gap-4 rounded-2xl p-4 md:p-5', confirmed && 'ring-2 ring-sage')}>
      <header className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className="text-balance wrap-anywhere font-serif text-xl font-semibold">{meetup.title}</h3>
          <p className="text-sm text-muted-foreground">Propuesta de {isMine ? 'vos' : (author?.name ?? 'alguien')}</p>
        </div>
        {confirmed && (
          <span className="rounded-full bg-sage px-3 py-1 text-xs font-semibold text-sage-ink">Confirmada</span>
        )}
        {isMine && (
          <button
            type="button"
            disabled={pending}
            onClick={() => confirm('¿Borrar esta juntada?') && run(() => deleteMeetup(meetup.id))}
            className="flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            <span className="sr-only">Borrar juntada</span>
          </button>
        )}
      </header>

      <ul className="flex flex-col gap-1.5 text-sm">
        <li className="flex items-center gap-2 capitalize">
          <CalendarDays className="size-4 text-muted-foreground" aria-hidden="true" />
          {dayFmt.format(parseDay(meetup.day))}
        </li>
        {meetup.time && (
          <li className="flex items-center gap-2">
            <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
            {meetup.time} h
          </li>
        )}
        {meetup.place && (
          <li className="flex items-center gap-2">
            <MapPin className="size-4 text-muted-foreground" aria-hidden="true" />
            {meetup.place}
          </li>
        )}
      </ul>

      {meetup.notes && <p className="whitespace-pre-wrap text-pretty leading-relaxed">{meetup.notes}</p>}

      <div className="flex flex-col gap-2 border-t border-border pt-3">
        <h4 className="text-sm font-medium">Respuestas</h4>
        <ul className="flex flex-wrap gap-2">
          {members
            .filter((m) => m.id !== meetup.userId)
            .map((m) => {
              const vote = meetup.votes.find((v) => v.userId === m.id)
              return (
                <li
                  key={m.id}
                  className={cn(
                    'flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-sm',
                    vote ? STATUS_STYLE[vote.status] : 'bg-muted text-muted-foreground',
                  )}
                >
                  <MemberAvatar name={m.name} color={m.color} image={m.image} size="sm" />
                  <span>
                    {m.id === me ? 'Vos' : m.name}:{' '}
                    {vote
                      ? vote.status === 'other' && vote.altDay
                        ? `propone ${shortFmt.format(parseDay(vote.altDay))}`
                        : VOTE_STATUS[vote.status]
                      : 'sin responder'}
                  </span>
                </li>
              )
            })}
        </ul>
      </div>

      {!isMine && (
        <fieldset className="flex flex-col gap-2" disabled={pending}>
          <legend className="mb-2 text-sm font-medium">Tu respuesta</legend>
          <div className="flex flex-wrap gap-2">
            {(['yes', 'no'] as const).map((status) => (
              <button
                key={status}
                type="button"
                aria-pressed={myVote?.status === status}
                onClick={() => run(() => voteMeetup(meetup.id, status, null))}
                className={cn(
                  'rounded-full border px-4 py-1.5 text-sm transition disabled:opacity-60',
                  myVote?.status === status ? cn('border-transparent', STATUS_STYLE[status]) : 'border-border hover:bg-muted',
                )}
              >
                {VOTE_STATUS[status]}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor={`alt-${meetup.id}`} className="text-sm">
              Propongo otra fecha:
            </label>
            <input
              id={`alt-${meetup.id}`}
              type="date"
              min={localToday()}
              value={altDay}
              onChange={(e) => setAltDay(e.target.value)}
              className="h-9 rounded-lg border border-input bg-background px-2 text-sm"
            />
            <button
              type="button"
              disabled={!altDay}
              onClick={() => run(() => voteMeetup(meetup.id, 'other', altDay))}
              className="rounded-full border border-border px-4 py-1.5 text-sm hover:bg-muted disabled:opacity-50"
            >
              Enviar
            </button>
          </div>
        </fieldset>
      )}

      {isMine && alternatives.length > 0 && (
        <div className="flex flex-col gap-2 rounded-xl bg-sky/25 p-3">
          <p className="text-sm font-medium text-sky-ink">Te propusieron otras fechas:</p>
          <div className="flex flex-wrap gap-2">
            {alternatives.map((v) => (
              <button
                key={v.userId}
                type="button"
                disabled={pending}
                onClick={() => run(() => adoptDate(meetup.id, v.altDay as string))}
                className="rounded-full bg-card px-3 py-1.5 text-sm hover:bg-muted"
              >
                Cambiar a {shortFmt.format(parseDay(v.altDay as string))}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">Al cambiar la fecha, los votos se reinician.</p>
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-rose-ink">
          {error}
        </p>
      )}
    </article>
  )
}
