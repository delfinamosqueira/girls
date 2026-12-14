import { JournalView } from '@/components/journal/journal-view'
import { PageHeading } from '@/components/page-heading'

export default function DiarioPage() {
  return (
    <>
      <PageHeading eyebrow="Solo para vos" title="Mi Diario" />
      <JournalView />
    </>
  )
}
