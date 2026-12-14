export const PASTELS = {
  sage: { label: 'Salvia', bg: 'bg-sage', soft: 'bg-sage/25', ring: 'ring-sage', text: 'text-sage-ink' },
  lavender: { label: 'Lavanda', bg: 'bg-lavender', soft: 'bg-lavender/30', ring: 'ring-lavender', text: 'text-lavender-ink' },
  rose: { label: 'Rosa', bg: 'bg-rose', soft: 'bg-rose/50', ring: 'ring-rose', text: 'text-rose-ink' },
  sky: { label: 'Celeste', bg: 'bg-sky', soft: 'bg-sky/40', ring: 'ring-sky', text: 'text-sky-ink' },
  peach: { label: 'Durazno', bg: 'bg-peach', soft: 'bg-peach/45', ring: 'ring-peach', text: 'text-peach-ink' },
} as const

export type PastelKey = keyof typeof PASTELS
export const PASTEL_KEYS = Object.keys(PASTELS) as PastelKey[]

export function isPastel(value: unknown): value is PastelKey {
  return typeof value === 'string' && value in PASTELS
}

export function pastel(value: string | null | undefined) {
  return PASTELS[isPastel(value) ? value : 'sage']
}
