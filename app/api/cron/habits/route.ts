import { eq, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { habitChecks, habits } from '@/lib/db/schema'
import { argentinaDay, cronAuthorized, sendPush } from '@/lib/push'

export async function GET(request: Request) {
  if (!cronAuthorized(request)) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const today = argentinaDay()
  const [totals, done] = await Promise.all([
    db.select({ userId: habits.userId, n: sql<number>`count(*)::int` }).from(habits).groupBy(habits.userId),
    db
      .select({ userId: habitChecks.userId, n: sql<number>`count(*)::int` })
      .from(habitChecks)
      .innerJoin(habits, eq(habits.id, habitChecks.habitId))
      .where(eq(habitChecks.day, today))
      .groupBy(habitChecks.userId),
  ])
  const doneBy = new Map(done.map((d) => [d.userId, d.n]))

  let sent = 0
  for (const t of totals) {
    const missing = t.n - (doneBy.get(t.userId) ?? 0)
    if (missing <= 0) continue
    sent += await sendPush([t.userId], {
      title: 'No te olvides de tus hábitos',
      body: missing === 1 ? 'Te falta marcar 1 hábito hoy.' : `Te faltan marcar ${missing} hábitos hoy.`,
      url: '/habitos',
      tag: 'habits',
    })
  }
  return Response.json({ ok: true, sent })
}
