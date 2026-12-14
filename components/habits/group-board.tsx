'use client'

import { Trophy } from 'lucide-react'
import useSWR from 'swr'
import { MemberAvatar } from '@/components/member-avatar'
import { pastel } from '@/lib/colors'
import { POINTS_GOAL_BONUS, POINTS_PER_CHECK } from '@/lib/points'
import { fetcher, type HabitsGroupResponse } from '@/lib/types'
import { cn } from '@/lib/utils'

export function GroupBoard({ month }: { month: string }) {
  const { data, isLoading, error } = useSWR<HabitsGroupResponse>(`/api/habits/group?month=${month}`, fetcher, {
    refreshInterval: 15000,
  })

  if (isLoading) return <p className="text-muted-foreground">Cargando el ranking…</p>
  if (error || !data) return <p className="text-muted-foreground">No pudimos cargar el ranking.</p>

  const byId = new Map(data.members.map((m) => [m.id, m]))
  const others = data.shared.filter((h) => h.userId !== data.me)

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="ranking-title" className="paper flex flex-col gap-4 rounded-2xl p-4 md:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="ranking-title" className="flex items-center gap-2 font-serif text-xl font-semibold">
            <Trophy className="size-5 text-accent" aria-hidden="true" />
            Ranking del mes
          </h2>
          <p className="text-xs text-muted-foreground">
            {POINTS_PER_CHECK} pts por día cumplido · +{POINTS_GOAL_BONUS} al llegar a la meta
          </p>
        </div>
        <ol className="flex flex-col gap-2">
          {data.ranking.map((r, i) => {
            const m = byId.get(r.userId)
            if (!m) return null
            const isMe = r.userId === data.me
            return (
              <li
                key={r.userId}
                className={cn(
                  'flex items-center gap-3 rounded-xl border px-3 py-2',
                  isMe ? 'border-accent/40 bg-accent/5' : 'border-border bg-background',
                )}
              >
                <span className="w-5 text-center font-serif text-lg font-semibold text-muted-foreground">{i + 1}</span>
                <MemberAvatar name={m.name} color={m.color} image={m.image} size="sm" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="truncate font-medium">
                    {m.name}
                    {isMe && <span className="text-muted-foreground"> (vos)</span>}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {r.goalsReached === 1 ? '1 meta cumplida' : `${r.goalsReached} metas cumplidas`}
                  </p>
                </div>
                <p className="font-serif text-xl font-semibold">
                  {r.points}
                  <span className="ml-1 font-sans text-xs font-normal text-muted-foreground">pts</span>
                </p>
              </li>
            )
          })}
        </ol>
      </section>

      <section aria-labelledby="shared-title" className="flex flex-col gap-3">
        <h2 id="shared-title" className="font-serif text-xl font-semibold">
          Hábitos de las chicas
        </h2>
        {others.length === 0 ? (
          <p className="text-pretty leading-relaxed text-muted-foreground">
            Nadie compartió hábitos todavía. Cuando alguien marque uno como compartido, aparece acá.
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {others.map((h) => {
              const m = byId.get(h.userId)
              const tone = pastel(h.color)
              const progress = Math.min(100, Math.round((h.done / h.monthlyGoal) * 100))
              return (
                <li key={h.id} className="paper flex flex-col gap-3 rounded-2xl p-4">
                  <div className="flex items-center gap-2">
                    {m && <MemberAvatar name={m.name} color={m.color} image={m.image} size="sm" />}
                    <div className="flex min-w-0 flex-1 flex-col">
                      <p className="truncate font-medium">{h.name}</p>
                      <p className="text-xs text-muted-foreground">{m?.name}</p>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      <span className="font-semibold text-foreground">{h.done}</span>/{h.monthlyGoal}
                    </p>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Progreso de ${m?.name ?? ''} en ${h.name}`}
                    className="h-2 overflow-hidden rounded-full bg-muted"
                  >
                    <div className={cn('h-full rounded-full', tone.bg)} style={{ width: `${progress}%` }} />
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
