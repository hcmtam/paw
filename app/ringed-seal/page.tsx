import type { Metadata } from 'next'
import { StoryPage } from '@/components/story/StoryPage'
import { INFO } from '@/lib/species'

export const metadata: Metadata = {
  title: `${INFO.seal.name} story | Paw`,
  description: 'A ringed seal tells why its pup needs sea ice with deep snow on top.',
}

export default function Page() {
  return <StoryPage species="seal" />
}
