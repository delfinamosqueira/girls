import { asc, desc, inArray } from 'drizzle-orm'
import { db } from '@/lib/db'
import { comments, posts, reactions, user } from '@/lib/db/schema'
import { getCurrentUser } from '@/lib/session'

export async function GET() {
  const me = await getCurrentUser()
  if (!me) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const rows = await db.select().from(posts).orderBy(desc(posts.createdAt)).limit(60)
  const ids = rows.map((p) => p.id)

  const [members, reacts, comms] = await Promise.all([
    db.select({ id: user.id, name: user.name, color: user.color, image: user.image }).from(user),
    ids.length ? db.select().from(reactions).where(inArray(reactions.postId, ids)) : [],
    ids.length
      ? db.select().from(comments).where(inArray(comments.postId, ids)).orderBy(asc(comments.createdAt))
      : [],
  ])

  return Response.json({
    me: me.id,
    members,
    posts: rows.map((p) => ({
      ...p,
      reactions: reacts.filter((r) => r.postId === p.id).map(({ userId, emoji }) => ({ userId, emoji })),
      comments: comms.filter((c) => c.postId === p.id),
    })),
  })
}
