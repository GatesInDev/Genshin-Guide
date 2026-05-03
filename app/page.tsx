import type { Metadata } from 'next'
import HomeClient from './HomeClient'

export const metadata: Metadata = {
  title: 'Teyvat Archive — Complete Genshin Impact Guide',
  description: 'Complete guide for Genshin Impact: characters, builds, weapons, artifacts, domains and more.',
}

export default function HomePage() {
  return <HomeClient />
}
