import { publicData } from '@/lib/publicData'
import type { Metadata } from 'next'
import { connectDB } from '@/lib/db'
import Character from '@/lib/models/Character'
import TierListClient from './TierListClient'


export const dynamic = 'force-static'

export const metadata: Metadata = {
  title: 'Tier List',
  description: 'Genshin Impact character tier list based on overall Spiral Abyss performance.',
}

async function getCharacters() {
  try {
    await connectDB()
    const chars = await Character.find({})
      .sort({ rarity: -1, name: 1 })
      .select('slug name namePt element rarity thumbnail tier')
      .lean()
    return chars
  } catch (error) {
    if (process.env.PAGES_EXPORT) throw error
    return []
  }
}

export default async function TierListPage() {
  const characters = publicData(await getCharacters())
  return <TierListClient characters={characters} />
}

