'use client'

import useSWR from 'swr'
import { fetcher, type FeedResponse } from '@/lib/types'
import { Composer } from './composer'
import { PostCard } from './post-card'

export function Feed() {
  const { data, error, isLoading, mutate } = useSWR<FeedResponse>('/api/feed', fetcher, {
    refreshInterval: 5000,
    revalidateOnFocus: true,
  })

  const members = new Map((data?.members ?? []).map((m) => [m.id, m]))
  const me = data ? members.get(data.me) : undefined

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      {me && <Composer me={me} onPosted={() => mutate()} />}

      {isLoading && <p className="text-center text-muted-foreground">Cargando el muro…</p>}
      {error && (
        <p role="alert" className="text-center text-rose-ink">
          No pudimos cargar el muro. Probá recargar la página.
        </p>
      )}

      {data && data.posts.length === 0 && (
        <div className="paper gingham-sage flex flex-col items-center gap-2 rounded-2xl p-8 text-center">
          <p className="font-serif text-xl font-semibold">El muro está esperando</p>
          <p className="text-pretty leading-relaxed text-muted-foreground">
            Contá algo lindo que te pasó hoy, un logro o algo que agradecés.
          </p>
        </div>
      )}

      <ul className="flex flex-col gap-5">
        {data?.posts.map((post) => (
          <li key={post.id}>
            <PostCard post={post} members={members} me={data.me} onChange={() => mutate()} />
          </li>
        ))}
      </ul>
    </div>
  )
}
