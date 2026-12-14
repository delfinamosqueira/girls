'use client'

import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PASTELS, PASTEL_KEYS, type PastelKey } from '@/lib/colors'

export function ColorPicker({
  value,
  onChange,
  label,
}: {
  value: PastelKey
  onChange: (value: PastelKey) => void
  label: string
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-3">
        {PASTEL_KEYS.map((key) => {
          const selected = key === value
          return (
            <label key={key} className="flex cursor-pointer flex-col items-center gap-1">
              <input
                type="radio"
                name={label}
                value={key}
                checked={selected}
                onChange={() => onChange(key)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  'flex size-9 items-center justify-center rounded-full border border-border transition peer-focus-visible:ring-2 peer-focus-visible:ring-ring',
                  PASTELS[key].bg,
                  selected && 'ring-2 ring-foreground ring-offset-2 ring-offset-card',
                )}
              >
                {selected && <Check className="size-4" aria-hidden="true" />}
              </span>
              <span className="text-xs text-muted-foreground">{PASTELS[key].label}</span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
