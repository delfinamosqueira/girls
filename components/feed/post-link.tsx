import { ExternalLink, Music, Play } from 'lucide-react'

function describe(url: URL) {
  const host = url.hostname.replace(/^www\./, '')
  if (host.endsWith('spotify.com')) return { label: 'Escuchar en Spotify', icon: Music }
  if (host.endsWith('music.apple.com')) return { label: 'Escuchar en Apple Music', icon: Music }
  if (host.endsWith('youtube.com') || host === 'youtu.be') return { label: 'Ver en YouTube', icon: Play }
  if (host.endsWith('tiktok.com')) return { label: 'Ver en TikTok', icon: Play }
  if (host.endsWith('instagram.com')) return { label: 'Ver en Instagram', icon: Play }
  return { label: host, icon: ExternalLink }
}

export function PostLink({ href }: { href: string }) {
  let url: URL
  try {
    url = new URL(href)
  } catch {
    return null
  }
  if (url.protocol !== 'https:') return null
  const { label, icon: Icon } = describe(url)

  return (
    <a
      href={url.href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 rounded-xl border border-border bg-muted/60 px-4 py-3 transition hover:bg-muted"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-lavender/40 text-lavender-ink">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-sm font-semibold">{label}</span>
        <span className="truncate text-xs text-muted-foreground">{url.href}</span>
      </span>
    </a>
  )
}
