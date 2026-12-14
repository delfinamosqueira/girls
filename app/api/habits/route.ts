import { and, asc, eq, gte, lt } from 'drizzle-orm'
import { db } from '@/lib/db'
import { habitChecks, habits } from '@/lib/db/schema'
import { getCurrentUser } from '@/lib/session'

function nextMonth(month: string) {
  const [y, m] = month.split('-').map(Number)
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`
}

export async function GET(request: Request) {
  const me = await getCurrentUser()
  if (!me) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const month = new URL(request.url).searchParams.get('month') ?? ''
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    return Response.json({ error: 'Invalid month' }, { status: 400 })
  }

  const [list, checks] = await Promise.all([
    db
      .select({ id: habits.id, name: habits.name, color: habits.color, monthlyGoal: habits.monthlyGoal, shared: habits.shared })
      .from(habits)
      .where(eq(habits.userId, me.id))
      .orderBy(asc(habits.createdAt)),
    db
      .select({ habitId: habitChecks.habitId, day: habitChecks.day })
      .from(habitChecks)
      .where(
        and(
          eq(habitChecks.userId, me.id),
          gte(habitChecks.day, `${month}-01`),
          lt(habitChecks.day, `${nextMonth(month)}-01`),
        ),
      ),
  ])

  return Response.json({ habits: list, checks })
}
