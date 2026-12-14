import {
  boolean,
  date,
  integer,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core'

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  color: text('color').notNull().default('sage'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const habits = pgTable('habits', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  name: text('name').notNull(),
  color: text('color').notNull().default('sage'),
  monthlyGoal: integer('monthlyGoal').notNull().default(20),
  shared: boolean('shared').notNull().default(false),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const habitChecks = pgTable(
  'habit_checks',
  {
    habitId: integer('habitId').notNull(),
    userId: text('userId').notNull(),
    day: date('day', { mode: 'string' }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.habitId, t.day] })],
)

export const posts = pgTable('posts', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  kind: text('kind').notNull().default('moment'),
  body: text('body').notNull(),
  imagePath: text('imagePath'),
  linkUrl: text('linkUrl'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const reactions = pgTable(
  'reactions',
  {
    postId: integer('postId').notNull(),
    userId: text('userId').notNull(),
    emoji: text('emoji').notNull(),
  },
  (t) => [primaryKey({ columns: [t.postId, t.userId, t.emoji] })],
)

export const journalEntries = pgTable('journal_entries', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  day: date('day', { mode: 'string' }).notNull(),
  mood: text('mood'),
  body: text('body').notNull(),
  sharedPostId: integer('sharedPostId'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const meetups = pgTable('meetups', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  title: text('title').notNull(),
  place: text('place'),
  notes: text('notes'),
  day: date('day', { mode: 'string' }).notNull(),
  time: text('time'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const meetupVotes = pgTable(
  'meetup_votes',
  {
    meetupId: integer('meetupId').notNull(),
    userId: text('userId').notNull(),
    status: text('status').notNull(),
    altDay: date('altDay', { mode: 'string' }),
  },
  (t) => [primaryKey({ columns: [t.meetupId, t.userId] })],
)

export const pushSubscriptions = pgTable('push_subscriptions', {
  endpoint: text('endpoint').primaryKey(),
  userId: text('userId').notNull(),
  p256dh: text('p256dh').notNull(),
  auth: text('auth').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const comments = pgTable('comments', {
  id: serial('id').primaryKey(),
  postId: integer('postId').notNull(),
  userId: text('userId').notNull(),
  body: text('body').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})
