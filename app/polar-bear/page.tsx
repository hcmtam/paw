import type { Metadata } from 'next'
import { StoryPage } from '@/components/story/StoryPage'
import { INFO } from '@/lib/species'

export const metadata: Metadata = {
  title: `${INFO.bear.name} story | Paw`,
  description: 'A polar bear tells how shrinking sea ice changes its hunting, its swims and its cubs.',
}

export default function Page() {
  return <StoryPage species="bear" />
}
