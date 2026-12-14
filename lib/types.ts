export type Member = { id: string; name: string; color: string; image: string | null }

export type FeedComment = { id: number; userId: string; body: string; createdAt: string }

export type FeedPost = {
  id: number
  userId: string
  kind: string
  body: string
  imagePath: string | null
  linkUrl: string | null
  createdAt: string
  reactions: { userId: string; emoji: string }[]
  comments: FeedComment[]
}

export type FeedResponse = { me: string; members: Member[]; posts: FeedPost[] }

export type Habit = { id: number; name: string; color: string; monthlyGoal: number; shared: boolean }

export type HabitsResponse = { habits: Habit[]; checks: { habitId: number; day: string }[] }

export type SharedHabit = {
  id: number
  userId: string
  name: string
  color: string
  monthlyGoal: number
  done: number
}

export type HabitsGroupResponse = {
  me: string
  members: Member[]
  ranking: { userId: string; points: number; goalsReached: number }[]
  shared: SharedHabit[]
  sharedChecks: { habitId: number; day: string }[]
}

export const POST_KINDS = {
  moment: 'Momento lindo',
  achievement: 'Logro',
  gratitude: 'Agradecimiento',
} as const

export const SHARED_ONLY_KINDS = { reflection: 'Del diario' } as const

export const POST_KIND_LABELS: Record<string, string> = { ...POST_KINDS, ...SHARED_ONLY_KINDS }

export const MOODS = {
  radiant: 'Radiante',
  calm: 'En calma',
  tired: 'Cansada',
  sad: 'Bajoneada',
  anxious: 'Ansiosa',
} as const

export type MoodKey = keyof typeof MOODS

export type JournalEntry = {
  id: number
  day: string
  mood: MoodKey | null
  body: string
  sharedPostId: number | null
  createdAt: string
}

export type JournalResponse = { entries: JournalEntry[] }

export const VOTE_STATUS = {
  yes: '¡Voy! / Me sirve',
  no: 'No puedo',
  other: 'Propongo otra fecha',
} as const

export type VoteStatus = keyof typeof VOTE_STATUS

export type MeetupVote = { userId: string; status: VoteStatus; altDay: string | null }

export type Meetup = {
  id: number
  userId: string
  title: string
  place: string | null
  notes: string | null
  day: string
  time: string | null
  votes: MeetupVote[]
}

export type MeetupsResponse = { me: string; members: Member[]; meetups: Meetup[] }

export const DAY_RE = /^\d{4}-\d{2}-\d{2}$/

export function localToday() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function parseDay(day: string) {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const REACTIONS = {
  heart: 'Corazón',
  star: 'Estrellita',
  clap: 'Aplausos',
} as const

export type PostKind = keyof typeof POST_KINDS
export type ReactionKey = keyof typeof REACTIONS

export const fetcher = async <T,>(url: string): Promise<T> => {
  const res = await fetch(url)
  if (!res.ok) throw new Error('Request failed')
  return res.json()
}
