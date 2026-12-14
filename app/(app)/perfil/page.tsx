import { redirect } from 'next/navigation'
import { NotificationSettings } from '@/components/notifications/notification-settings'
import { PageHeading } from '@/components/page-heading'
import { ProfileForm } from '@/components/profile/profile-form'
import { isPastel } from '@/lib/colors'
import { getCurrentUser } from '@/lib/session'

export const metadata = { title: 'Mi perfil · Nuestro 2027' }

export default async function ProfilePage() {
  const me = await getCurrentUser()
  if (!me) redirect('/sign-in')
  const color = (me as { color?: string }).color

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <PageHeading eyebrow="Así te ven las demás" title="Mi perfil" />
      <ProfileForm initialName={me.name} initialColor={color && isPastel(color) ? color : 'sage'} initialImage={me.image ?? null} />
      <NotificationSettings publicKey={process.env.VAPID_PUBLIC_KEY ?? null} />
    </div>
  )
}
