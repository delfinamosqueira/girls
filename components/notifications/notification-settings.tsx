'use client'

import { Bell, BellOff, Share, SquarePlus } from 'lucide-react'
import { useEffect, useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { removeSubscription, saveSubscription, sendTestPush } from '@/app/actions/push'

type Status = 'loading' | 'unsupported' | 'ios-install' | 'denied' | 'off' | 'on'

function urlBase64ToUint8Array(base64: string) {
  const padded = (base64 + '='.repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')
  const raw = atob(padded)
  return Uint8Array.from(raw, (c) => c.charCodeAt(0))
}

function isIos() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
}

export function NotificationSettings({ publicKey }: { publicKey: string | null }) {
  const [status, setStatus] = useState<Status>('loading')
  const [message, setMessage] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  useEffect(() => {
    const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
    if (!supported) {
      setStatus(isIos() && !isStandalone() ? 'ios-install' : 'unsupported')
      return
    }
    if (Notification.permission === 'denied') {
      setStatus('denied')
      return
    }
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => setStatus(sub && Notification.permission === 'granted' ? 'on' : 'off'))
      .catch(() => setStatus('unsupported'))
  }, [])

  function enable() {
    if (!publicKey) return setMessage('Las notificaciones todavía no están configuradas en el servidor.')
    startTransition(async () => {
      try {
        const permission = await Notification.requestPermission()
        if (permission !== 'granted') {
          setStatus(permission === 'denied' ? 'denied' : 'off')
          return
        }
        const reg = await navigator.serviceWorker.register('/sw.js')
        await navigator.serviceWorker.ready
        const sub =
          (await reg.pushManager.getSubscription()) ??
          (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(publicKey) }))
        const json = sub.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } }
        const res = await saveSubscription(json)
        if ('error' in res && res.error) return setMessage(res.error)
        setStatus('on')
        setMessage('Listo, te van a llegar los avisos en este dispositivo.')
      } catch {
        setMessage('No pudimos activar las notificaciones. Probá de nuevo.')
      }
    })
  }

  function disable() {
    startTransition(async () => {
      const reg = await navigator.serviceWorker.getRegistration()
      const sub = await reg?.pushManager.getSubscription()
      if (sub) {
        await removeSubscription(sub.endpoint)
        await sub.unsubscribe()
      }
      setStatus('off')
      setMessage(null)
    })
  }

  function test() {
    startTransition(async () => {
      const res = await sendTestPush()
      setMessage('error' in res && res.error ? res.error : 'Te mandamos una de prueba.')
    })
  }

  return (
    <section aria-labelledby="notif-heading" className="paper flex flex-col gap-4 rounded-2xl p-5">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sage/35 text-sage-ink">
          <Bell className="size-5" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-1">
          <h2 id="notif-heading" className="font-serif text-xl font-semibold">
            Notificaciones
          </h2>
          <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
            Juntadas nuevas, publicaciones, recordatorio de hábitos y un “¿cómo estás hoy?” diario, aunque tengas la app
            cerrada.
          </p>
        </div>
      </div>

      {status === 'ios-install' && (
        <div className="flex flex-col gap-2 rounded-xl bg-muted p-4 text-sm leading-relaxed">
          <p className="font-medium">En iPhone primero hay que agregarla a la pantalla de inicio:</p>
          <ol className="flex flex-col gap-1.5">
            <li className="flex items-center gap-2">
              <Share className="size-4 shrink-0" aria-hidden="true" />
              Tocá Compartir en Safari.
            </li>
            <li className="flex items-center gap-2">
              <SquarePlus className="size-4 shrink-0" aria-hidden="true" />
              Elegí “Agregar a inicio”.
            </li>
            <li>Abrila desde el ícono nuevo y volvé a esta pantalla.</li>
          </ol>
        </div>
      )}

      {status === 'unsupported' && (
        <p className="text-sm text-muted-foreground">Este navegador no permite notificaciones. Probá con Chrome o Safari actualizado.</p>
      )}

      {status === 'denied' && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          Bloqueaste las notificaciones para esta app. Activalas desde los ajustes del teléfono o del navegador y volvé a
          entrar.
        </p>
      )}

      {status === 'off' && (
        <Button type="button" onClick={enable} disabled={pending} className="self-start rounded-full px-5">
          <Bell className="size-4" aria-hidden="true" />
          {pending ? 'Activando…' : 'Activar en este dispositivo'}
        </Button>
      )}

      {status === 'on' && (
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={test} disabled={pending} className="rounded-full px-5">
            Enviar una de prueba
          </Button>
          <Button type="button" variant="outline" onClick={disable} disabled={pending} className="rounded-full px-5">
            <BellOff className="size-4" aria-hidden="true" />
            Desactivar
          </Button>
        </div>
      )}

      {message && (
        <p role="status" className="text-sm text-muted-foreground">
          {message}
        </p>
      )}
    </section>
  )
}
