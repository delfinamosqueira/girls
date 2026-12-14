import { asc } from 'drizzle-orm'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AppNav } from '@/components/app-nav'
import { MemberAvatar } from '@/components/member-avatar'
import { SignOutButton } from '@/components/sign-out-button'
import { db } from '@/lib/db'
import { user } from '@/lib/db/schema'
import { getCurrentUser } from '@/lib/session'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const me = await getCurrentUser()
  if (!me) redirect('/sign-in')

  const members = await db
    .select({ id: user.id, name: user.name, color: user.color, image: user.image })
    .from(user)
    .orderBy(asc(user.createdAt))

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border bg-card">
        <div className="gingham h-3" aria-hidden="true" />
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2" aria-label={`Grupo: ${members.map((m) => m.name).join(', ')}`}>
              {members.map((m) => (
                <MemberAvatar key={m.id} name={m.name} color={m.color} image={m.image} size="sm" />
              ))}
            </div>
            <p className="font-serif text-lg font-semibold">Nuestro 2027</p>
          </div>
          <AppNav variant="top" />
          <div className="flex items-center gap-1">
            <Link
              href="/perfil"
              className="flex items-center gap-2 rounded-full py-1 pr-3 pl-1 text-sm font-medium transition hover:bg-muted"
            >
              <MemberAvatar
                name={members.find((m) => m.id === me.id)?.name ?? me.name}
                color={members.find((m) => m.id === me.id)?.color ?? 'sage'}
                image={members.find((m) => m.id === me.id)?.image}
                size="sm"
              />
              Mi perfil
            </Link>
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-28 md:pb-12">{children}</main>
      <AppNav variant="bottom" />
    </div>
  )
}
