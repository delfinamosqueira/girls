import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'
import { AuthShell } from '@/components/auth-shell'
import { getCurrentUser } from '@/lib/session'

export default async function SignUpPage() {
  if (await getCurrentUser()) redirect('/')
  return (
    <AuthShell title="Bienvenida al grupo" subtitle="Solo para nosotras tres. Necesitás el código de invitación.">
      <AuthForm mode="sign-up" />
    </AuthShell>
  )
}
