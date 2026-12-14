import { and, asc, gte, lt } from 'drizzle-orm'
import { db } from '@/lib/db'
import { habitChecks, habits, user } from '@/lib/db/schema'
import { getCurrentUser } from '@/lib/session'
import { nextMonth, scoreHabit } from '@/lib/points'

export async function GET(request: Request) {
  const me = await getCurrentUser()
  if (!me) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const month = new URL(request.url).searchParams.get('month') ?? ''
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    return Response.json({ error: 'Invalid month' }, { status: 400 })
  }

  const [members, allHabits, checks] = await Promise.all([
    db.select({ id: user.id, name: user.name, color: user.color, image: user.image }).from(user),
    db
      .select({
        id: habits.id,
        userId: habits.userId,
        name: habits.name,
        color: habits.color,
        monthlyGoal: habits.monthlyGoal,
        shared: habits.shared,
      })
      .from(habits)
      .orderBy(asc(habits.createdAt)),
    db
      .select({ habitId: habitChecks.habitId, day: habitChecks.day })
      .from(habitChecks)
      .where(and(gte(habitChecks.day, `${month}-01`), lt(habitChecks.day, `${nextMonth(month)}-01`))),
  ])

  const countByHabit = new Map<number, number>()
  for (const c of checks) countByHabit.set(c.habitId, (countByHabit.get(c.habitId) ?? 0) + 1)

  const ranking = members
    .map((m) => {
      const own = allHabits.filter((h) => h.userId === m.id)
      const points = own.reduce((sum, h) => sum + scoreHabit(countByHabit.get(h.id) ?? 0, h.monthlyGoal), 0)
      const goalsReached = own.filter((h) => (countByHabit.get(h.id) ?? 0) >= h.monthlyGoal).length
      return { userId: m.id, points, goalsReached }
    })
    .sort((a, b) => b.points - a.points)

  // Only shared habits expose their name and daily detail; private ones only count toward points.
  const sharedIds = new Set(allHabits.filter((h) => h.shared).map((h) => h.id))
  const shared = allHabits
    .filter((h) => h.shared)
    .map(({ shared: _s, ...h }) => ({ ...h, done: countByHabit.get(h.id) ?? 0 }))

  return Response.json({
    me: me.id,
    members,
    ranking,
    shared,
    sharedChecks: checks.filter((c) => sharedIds.has(c.habitId)),
  })
}
