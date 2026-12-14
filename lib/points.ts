export const POINTS_PER_CHECK = 10
export const POINTS_GOAL_BONUS = 50

export function nextMonth(month: string) {
  const [y, m] = month.split('-').map(Number)
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`
}

export function scoreHabit(checks: number, monthlyGoal: number) {
  return checks * POINTS_PER_CHECK + (checks >= monthlyGoal ? POINTS_GOAL_BONUS : 0)
}
