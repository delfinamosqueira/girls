'use client'

import { Hand, Heart, Sparkles, Trash2 } from 'lucide-react'
import { useState, useTransition } from 'react'
import { MemberAvatar } from '@/components/member-avatar'
import { addComment, deleteComment, deletePost, toggleReaction } from '@/app/actions/feed'
import { PostLink } from '@/components/feed/post-link'
import { pastel } from '@/lib/colors'
import { fileSrc } from '@/lib/resize-image'
import { cn } from '@/lib/utils'
import { POST_KIND_LABELS, REACTIONS, type FeedPost, type Member, type ReactionKey } from '@/lib/types'

const REACTION_ICONS: Record<ReactionKey, typeof Heart> = { heart: Heart, star: Sparkles, clap: Hand }

const timeFmt = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

const unknownMember: Member = { id: '', name: 'Alguien', color: 'sage', image: null }

export function PostCard({
  post,
  members,
  me,
  onChange,
}: {
  post: FeedPost
  members: Map<string, Member>
  me: string
  onChange: () => void
}) {
  const author = members.get(post.userId) ?? unknownMember
  const tone = pastel(author.color)
  const [comment, setComment] = useState('')
  const [pending, startTransition] = useTransition()

  const run = (fn: () => Promise<unknown>) =>
    startTransition(async () => {
      await fn()
      onChange()
    })

  return (
    <article className="paper overflow-hidden rounded-2xl">
      <div className={cn('h-1.5', tone.bg)} aria-hidden="true" />
      <div className="flex flex-col gap-4 p-4 md:p-5">
        <header className="flex items-center gap-3">
          <MemberAvatar name={author.name} color={author.color} image={author.image} />
          <div className="flex flex-1 flex-col">
            <p className="font-semibold">{author.name}</p>
            <p className="text-xs text-muted-foreground">
              <time dateTime={post.createdAt}>{timeFmt.format(new Date(post.createdAt))}</time>
            </p>
          </div>
          <span className={cn('rounded-full px-3 py-1 text-xs font-medium', tone.soft, tone.text)}>
            {POST_KIND_LABELS[post.kind] ?? 'Momento'}
          </span>
          {post.userId === me && (
            <button
              type="button"
              disabled={pending}
              onClick={() => confirm('¿Borrar esta publicación?') && run(() => deletePost(post.id))}
              className="flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              <span className="sr-only">Borrar publicación</span>
            </button>
          )}
        </header>

        {post.body && (
          <p className="whitespace-pre-wrap text-pretty font-serif text-lg leading-relaxed">{post.body}</p>
        )}

        {post.imagePath && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={fileSrc(post.imagePath)}
            alt={`Foto compartida por ${author.name}`}
            loading="lazy"
            className="max-h-[32rem] w-full rounded-xl bg-muted object-cover"
          />
        )}

        {post.linkUrl && <PostLink href={post.linkUrl} />}

        <div className="flex flex-wrap gap-2">
          {(Object.keys(REACTIONS) as ReactionKey[]).map((key) => {
            const who = post.reactions.filter((r) => r.emoji === key)
            const mine = who.some((r) => r.userId === me)
            const Icon = REACTION_ICONS[key]
            return (
              <button
                key={key}
                type="button"
                aria-pressed={mine}
                disabled={pending}
                onClick={() => run(() => toggleReaction(post.id, key))}
                title={who.map((r) => members.get(r.userId)?.name ?? '').join(', ') || REACTIONS[key]}
                className={cn(
                  'flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition',
                  mine ? 'border-transparent bg-rose text-rose-ink' : 'border-border hover:bg-muted',
                )}
              >
                <Icon className={cn('size-4', mine && 'fill-current')} aria-hidden="true" />
                <span className="sr-only">{REACTIONS[key]}</span>
                {who.length > 0 && <span>{who.length}</span>}
              </button>
            )
          })}
        </div>

        {post.comments.length > 0 && (
          <ul className="flex flex-col gap-3 border-t border-border pt-4">
            {post.comments.map((c) => {
              const who = members.get(c.userId) ?? unknownMember
              return (
                <li key={c.id} className="flex items-start gap-2">
                  <MemberAvatar name={who.name} color={who.color} image={who.image} size="sm" />
                  <div className="flex-1 rounded-xl bg-muted px-3 py-2">
                    <p className="text-sm font-semibold">{who.name}</p>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">{c.body}</p>
                  </div>
                  {c.userId === me && (
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => run(() => deleteComment(c.id))}
                      className="mt-1 flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      <span className="sr-only">Borrar comentario</span>
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!comment.trim()) return
            const text = comment
            setComment('')
            run(() => addComment(post.id, text))
          }}
          className="flex gap-2"
        >
          <label htmlFor={`comment-${post.id}`} className="sr-only">
            Escribí un comentario
          </label>
          <input
            id={`comment-${post.id}`}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={600}
            placeholder="Dejale un mensajito…"
            className="h-10 flex-1 rounded-full border border-input bg-background px-4 text-sm outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-ring/40"
          />
          <button
            type="submit"
            disabled={pending || !comment.trim()}
            className="rounded-full bg-sage/35 px-4 text-sm font-medium text-sage-ink transition hover:bg-sage/50 disabled:opacity-50"
          >
            Enviar
          </button>
        </form>
      </div>
    </article>
  )
}
