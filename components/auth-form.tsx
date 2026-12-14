'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ColorPicker } from '@/components/color-picker'
import { authClient } from '@/lib/auth-client'
import type { PastelKey } from '@/lib/colors'

const inputClass =
  'h-11 w-full rounded-lg border border-input bg-card px-3 text-base outline-none transition focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-ring/40'

const ERRORS: Record<string, string> = {
  INVALID_INVITE: 'El código de invitación no es correcto.',
  GROUP_FULL: 'El grupo ya está completo: somos tres.',
  INVALID_COLOR: 'Elegí uno de los colores de la lista.',
  PASSWORD_TOO_SHORT: 'La contraseña tiene que tener al menos 8 caracteres.',
  PASSWORD_TOO_LONG: 'La contraseña es demasiado larga.',
  USER_ALREADY_EXISTS: 'Ya existe una cuenta con ese email. Probá entrar.',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'Ya existe una cuenta con ese email. Probá entrar.',
  INVALID_EMAIL: 'El email no parece válido.',
  INVALID_ORIGIN: 'El navegador bloqueó la solicitud (origen no permitido). Recargá la vista previa.',
  MISSING_OR_NULL_ORIGIN: 'El navegador bloqueó la solicitud (origen no permitido). Recargá la vista previa.',
}

export function AuthForm({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  const router = useRouter()
  const [color, setColor] = useState<PastelKey>('sage')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const isSignUp = mode === 'sign-up'

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const form = new FormData(e.currentTarget)
    const email = String(form.get('email') ?? '')
    const password = String(form.get('password') ?? '')

    const { error } = isSignUp
      ? await authClient.signUp.email({
          email,
          password,
          name: String(form.get('name') ?? '').trim(),
          color,
          fetchOptions: { headers: { 'x-invite-code': String(form.get('invite') ?? '') } },
        })
      : await authClient.signIn.email({ email, password })

    setLoading(false)
    if (error) {
      const code = error.code ?? ''
      setError(
        ERRORS[error.message ?? ''] ??
          ERRORS[code] ??
          (isSignUp
            ? `No pudimos crear la cuenta${code ? ` (${code})` : ''}. Revisá los datos.`
            : 'Email o contraseña incorrectos.'),
      )
      return
    }
    router.push('/')
    router.refresh()
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      {isSignUp && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name" className="text-sm font-medium">
            Tu nombre
          </label>
          <input id="name" name="name" required maxLength={40} autoComplete="given-name" className={inputClass} />
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <input id="email" name="email" type="email" required autoComplete="email" className={inputClass} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="text-sm font-medium">
          Contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete={isSignUp ? 'new-password' : 'current-password'}
          className={inputClass}
        />
      </div>
      {isSignUp && (
        <>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="invite" className="text-sm font-medium">
              Código de invitación
            </label>
            <input id="invite" name="invite" required autoComplete="off" className={inputClass} />
          </div>
          <ColorPicker label="Tu color en el grupo" value={color} onChange={setColor} />
        </>
      )}

      {error && (
        <p role="alert" className="rounded-lg bg-rose/50 px-3 py-2 text-sm text-rose-ink">
          {error}
        </p>
      )}

      <Button type="submit" disabled={loading} className="h-11 rounded-full text-base">
        {loading ? 'Un segundito…' : isSignUp ? 'Crear mi cuenta' : 'Entrar'}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        {isSignUp ? '¿Ya tenés cuenta? ' : '¿Primera vez acá? '}
        <Link href={isSignUp ? '/sign-in' : '/sign-up'} className="font-medium text-foreground underline underline-offset-4">
          {isSignUp ? 'Entrá' : 'Creá tu cuenta'}
        </Link>
      </p>
    </form>
  )
}
