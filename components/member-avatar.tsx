import { cn } from '@/lib/utils'
import { pastel } from '@/lib/colors'
import { fileSrc } from '@/lib/resize-image'

const SIZES = {
  sm: 'size-7 text-xs',
  md: 'size-10 text-base',
  lg: 'size-24 text-4xl',
}

export function MemberAvatar({
  name,
  color,
  image,
  size = 'md',
  className,
}: {
  name: string
  color: string
  image?: string | null
  size?: keyof typeof SIZES
  className?: string
}) {
  const p = pastel(color)
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-card font-serif font-semibold text-foreground',
        p.bg,
        SIZES[size],
        className,
      )}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={fileSrc(image)} alt="" className="size-full object-cover" />
      ) : (
        name.trim().charAt(0).toUpperCase() || '?'
      )}
    </span>
  )
}
