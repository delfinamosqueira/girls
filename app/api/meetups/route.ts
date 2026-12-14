import { asc, gte, inArray } from 'drizzle-orm'
import { db } from '@/lib/db'
import { meetups, meetupVotes, user } from '@/lib/db/schema'
import { getCurrentUser } from '@/lib/session'

export async function GET() {
  const me = await getCurrentUser()
  if (!me) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const cutoff = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10)
  const rows = await db
    .select({
      id: meetups.id,
      userId: meetups.userId,
      title: meetups.title,
      place: meetups.place,
      notes: meetups.notes,
      day: meetups.day,
      time: meetups.time,
    })
    .from(meetups)
    .where(gte(meetups.day, cutoff))
    .orderBy(asc(meetups.day), asc(meetups.time))
  const ids = rows.map((m) => m.id)

  const [members, votes] = await Promise.all([
    db.select({ id: user.id, name: user.name, color: user.color, image: user.image }).from(user),
    ids.length ? db.select().from(meetupVotes).where(inArray(meetupVotes.meetupId, ids)) : [],
  ])

  return Response.json({
    me: me.id,
    members,
    meetups: rows.map((m) => ({
      ...m,
      votes: votes
        .filter((v) => v.meetupId === m.id)
        .map(({ userId, status, altDay }) => ({ userId, status, altDay })),
    })),
  })
}
