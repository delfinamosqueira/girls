'use client'

import useSWR from 'swr'
import { fetcher, localToday, type Meetup, type MeetupsResponse } from '@/lib/types'
import { MeetupForm } from './meetup-form'
import { MeetupCard } from './meetup-card'
import { Countdown } from './countdown'

export function isConfirmed(meetup: Meetup, memberIds: string[]) {
  const others = memberIds.filter((id) => id !== meetup.userId)
  return others.length > 0 && others.every((id) => meetup.votes.some((v) => v.userId === id && v.status === 'yes'))
}

export function MeetupsView() {
  const { data, error, isLoading, mutate } = useSWR<MeetupsResponse>('/api/meetups', fetcher, {
    refreshInterval: 10000,
  })

  const today = localToday()
  const memberIds = data?.members.map((m) => m.id) ?? []
  const upcoming = data?.meetups.filter((m) => m.day >= today) ?? []
  const confirmed = upcoming.filter((m) => isConfirmed(m, memberIds))
  const pending = upcoming.filter((m) => !isConfirmed(m, memberIds))
  const next = confirmed[0]

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-8">
      {next && <Countdown meetup={next} />}

      <MeetupForm onSaved={() => mutate()} />

      {isLoading && <p className="text-center text-muted-foreground">Buscando planes…</p>}
      {error && (
        <p role="alert" className="text-center text-rose-ink">
          No pudimos cargar las juntadas. Probá recargar la página.
        </p>
      )}

      {data && (
        <>
          <section aria-labelledby="pending-heading" className="flex flex-col gap-4">
            <h2 id="pending-heading" className="font-serif text-xl font-semibold">
              Propuestas para votar
            </h2>
            {pending.length === 0 ? (
              <p className="text-muted-foreground">No hay propuestas abiertas. ¡Proponé la próxima!</p>
            ) : (
              <ul className="flex flex-col gap-4">
                {pending.map((m) => (
                  <li key={m.id}>
                    <MeetupCard meetup={m} me={data.me} members={data.members} onChange={() => mutate()} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          {confirmed.length > 0 && (
            <section aria-labelledby="confirmed-heading" className="flex flex-col gap-4">
              <h2 id="confirmed-heading" className="font-serif text-xl font-semibold">
                Confirmadas
              </h2>
              <ul className="flex flex-col gap-4">
                {confirmed.map((m) => (
                  <li key={m.id}>
                    <MeetupCard meetup={m} me={data.me} members={data.members} confirmed onChange={() => mutate()} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  )
}
