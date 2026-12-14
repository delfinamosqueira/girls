import Image from 'next/image'

export function ComingSoon({ text }: { text: string }) {
  return (
    <div className="paper mx-auto flex max-w-md flex-col items-center gap-3 rounded-2xl p-8 text-center">
      <Image src="/images/sprig.png" alt="" width={96} height={96} className="size-20 object-contain" />
      <h2 className="font-serif text-xl font-semibold">Estamos plantando esto</h2>
      <p className="text-pretty leading-relaxed text-muted-foreground">{text}</p>
    </div>
  )
}
