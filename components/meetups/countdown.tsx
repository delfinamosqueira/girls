import { localToday, parseDay, type Meetup } from '@/lib/types'

const dayFmt = new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })

export function Countdown({ meetup }: { meetup: Meetup }) {
  const days = Math.round((parseDay(meetup.day).getTime() - parseDay(localToday()).getTime()) / 86400000)
  const label = days === 0 ? '¡Es hoy!' : days === 1 ? 'Falta 1 día' : `Faltan ${days} días`

  return (
    <section
      aria-label="Próxima juntada confirmada"
      className="paper gingham-sage flex flex-col items-center gap-2 rounded-3xl p-6 text-center md:p-8"
    >
      <p className="text-xs font-medium uppercase tracking-widest text-sage-ink">Próxima juntada</p>
      <p className="font-serif text-4xl font-semibold text-balance md:text-5xl">{label}</p>
      <p className="text-pretty text-lg leading-relaxed">
        <span className="font-semibold">{meetup.title}</span>
        {' · '}
        <span className="capitalize">{dayFmt.format(parseDay(meetup.day))}</span>
        {meetup.time && ` · ${meetup.time} h`}
        {meetup.place && ` · ${meetup.place}`}
      </p>
    </section>
  )
}
