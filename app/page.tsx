import { publicData } from '@/lib/publicData'
import type { Metadata } from 'next'
import { connectDB } from '@/lib/db'
import Character from '@/lib/models/Character'
import HomeClient from './HomeClient'


export const dynamic = 'force-static'

export const metadata: Metadata = {
  title: { absolute: 'Teyvat Archive — Complete Genshin Impact Guide' },
  description:
    'Complete fan guide for Genshin Impact: characters, builds, weapons, artifacts, tier list and more. Multilingual — EN, PT, JA, ZH.',
  openGraph: {
    title: 'Teyvat Archive — Complete Genshin Impact Guide',
    description:
      'Complete fan guide for Genshin Impact: characters, builds, weapons, artifacts, tier list and more.',
    url: '/',
  },
}

async function getRecentCharacters() {
  try {
    await connectDB()
    const chars = await Character.find({})
      .sort({ _id: -1 })
      .limit(7)
      .select('slug name element thumbnail rarity')
      .lean()
    return publicData(chars) as {
      slug: string; name: string; element: string; thumbnail?: string; rarity: number
    }[]
  } catch (error) {
    if (process.env.PAGES_EXPORT) throw error
    return []
  }
}

export default async function HomePage() {
  const recentChars = await getRecentCharacters()
  return <HomeClient recentChars={recentChars} />
}

