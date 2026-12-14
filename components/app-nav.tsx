'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookHeart, CalendarHeart, Flower2, ListChecks } from 'lucide-react'
import { cn } from '@/lib/utils'

const TABS = [
  { href: '/', label: 'Muro', short: 'Muro', icon: Flower2 },
  { href: '/habitos', label: 'Track de hábitos', short: 'Hábitos', icon: ListChecks },
  { href: '/diario', label: 'Journal', short: 'Journal', icon: BookHeart },
  { href: '/juntadas', label: 'Juntadas', short: 'Juntadas', icon: CalendarHeart },
]

export function AppNav({ variant }: { variant: 'bottom' | 'top' }) {
  const pathname = usePathname()

  if (variant === 'top') {
    return (
      <nav aria-label="Secciones" className="hidden items-center gap-1 md:flex">
        {TABS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition',
                active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </Link>
          )
        })}
      </nav>
    )
  }

  return (
    <nav
      aria-label="Secciones"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[max(env(safe-area-inset-bottom),0.75rem)] backdrop-blur md:hidden"
    >
      <ul className="mx-auto flex max-w-md items-stretch justify-around">
        {TABS.map(({ href, short: label, icon: Icon }) => {
          const active = pathname === href
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center gap-1 pt-3 pb-1 text-xs font-medium',
                  active ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                <span className={cn('flex h-7 w-12 items-center justify-center rounded-full transition', active && 'bg-sage/35')}>
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
