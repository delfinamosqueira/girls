import { Feed } from '@/components/feed/feed'
import { PageHeading } from '@/components/page-heading'

export default function HomePage() {
  return (
    <>
      <PageHeading eyebrow="Las tres" title="Nuestro Muro" />
      <Feed />
    </>
  )
}
