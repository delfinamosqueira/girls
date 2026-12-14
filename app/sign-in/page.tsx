import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'
import { AuthShell } from '@/components/auth-shell'
import { getCurrentUser } from '@/lib/session'

export default async function SignInPage() {
  if (await getCurrentUser()) redirect('/')
  return (
    <AuthShell title="Hola de nuevo" subtitle="Nuestro rincón de hábitos, cosas lindas y juntadas.">
      <AuthForm mode="sign-in" />
    </AuthShell>
  )
}
