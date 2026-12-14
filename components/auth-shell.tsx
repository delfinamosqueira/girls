import Image from 'next/image'

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col">
      <div className="gingham h-24 border-b border-border md:h-32" aria-hidden="true" />
      <div className="mx-auto -mt-14 flex w-full max-w-md flex-col gap-6 px-4 pb-12">
        <div className="paper flex flex-col gap-6 rounded-2xl p-6 md:p-8">
          <div className="flex flex-col items-center gap-3 text-center">
            <Image src="/images/sprig.png" alt="" width={112} height={112} className="size-24 object-contain" priority />
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Nuestro 2027</p>
            <h1 className="text-balance font-serif text-3xl font-semibold">{title}</h1>
            <p className="text-pretty leading-relaxed text-muted-foreground">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </main>
  )
}
