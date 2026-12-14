import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { journalEntries, meetups } from '@/lib/db/schema'
import { allMemberIds, argentinaDay, cronAuthorized, sendPush } from '@/lib/push'

export async function GET(request: Request) {
  if (!cronAuthorized(request)) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const today = argentinaDay()
  const tomorrow = argentinaDay(1)
  const [members, wrote, upcoming] = await Promise.all([
    allMemberIds(),
    db.select({ userId: journalEntries.userId }).from(journalEntries).where(eq(journalEntries.day, today)),
    db.select({ title: meetups.title, time: meetups.time }).from(meetups).where(eq(meetups.day, tomorrow)),
  ])

  const wroteToday = new Set(wrote.map((w) => w.userId))
  let sent = await sendPush(
    members.filter((id) => !wroteToday.has(id)),
    { title: '¿Cómo estás hoy?', body: 'Tomate un minuto para escribir en tu journal.', url: '/diario', tag: 'checkin' },
  )

  for (const m of upcoming) {
    sent += await sendPush(members, {
      title: 'Mañana se juntan',
      body: m.time ? `${m.title} · ${m.time} hs` : m.title,
      url: '/juntadas',
      tag: `meetup-${tomorrow}`,
    })
  }
  return Response.json({ ok: true, sent })
}
