import type { Metadata } from 'next'
import { StoryPage } from '@/components/story/StoryPage'
import { INFO } from '@/lib/species'

export const metadata: Metadata = {
  title: `${INFO.bearded.name} story | Paw`,
  description: 'A bearded seal tells why it needs sea ice over shallow water.',
}

export default function Page() {
  return <StoryPage species="bearded" />
}
