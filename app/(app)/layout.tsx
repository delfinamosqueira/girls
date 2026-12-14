import { eq } from 'drizzle-orm'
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

  const [self] = await db
    .select({ name: user.name, color: user.color, image: user.image })
    .from(user)
    .where(eq(user.id, me.id))

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <header className="border-b border-border bg-card">
        <div className="gingham h-3" aria-hidden="true" />
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <p className="font-serif text-lg font-semibold">Nuestro 2027</p>
          <AppNav variant="top" />
          <div className="flex items-center gap-1">
            <Link
              href="/perfil"
              className="flex items-center gap-2 rounded-full p-1 text-sm font-medium transition hover:bg-muted sm:pr-3"
            >
              <MemberAvatar name={self?.name ?? me.name} color={self?.color ?? 'sage'} image={self?.image} size="sm" />
              <span className="sr-only sm:not-sr-only">Mi perfil</span>
            </Link>
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 min-w-0 px-4 pt-6 pb-36 md:pb-12">{children}</main>
      <AppNav variant="bottom" />
    </div>
  )
}
