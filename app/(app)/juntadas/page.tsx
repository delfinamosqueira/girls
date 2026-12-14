import { MeetupsView } from '@/components/meetups/meetups-view'
import { PageHeading } from '@/components/page-heading'

export default function JuntadasPage() {
  return (
    <>
      <PageHeading eyebrow="Para vernos seguido" title="Juntadas" />
      <MeetupsView />
    </>
  )
}
