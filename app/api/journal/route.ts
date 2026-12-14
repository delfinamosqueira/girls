import { desc, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { journalEntries } from '@/lib/db/schema'
import { getCurrentUser } from '@/lib/session'

export async function GET() {
  const me = await getCurrentUser()
  if (!me) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const entries = await db
    .select({
      id: journalEntries.id,
      day: journalEntries.day,
      mood: journalEntries.mood,
      body: journalEntries.body,
      sharedPostId: journalEntries.sharedPostId,
      createdAt: journalEntries.createdAt,
    })
    .from(journalEntries)
    .where(eq(journalEntries.userId, me.id))
    .orderBy(desc(journalEntries.day), desc(journalEntries.createdAt))
    .limit(200)

  return Response.json({ entries })
}
