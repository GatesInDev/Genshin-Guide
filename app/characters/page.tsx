import type { Metadata } from 'next'
import { connectDB } from '@/lib/db'
import Character from '@/lib/models/Character'
import { withAllTranslationsBatch } from '@/lib/i18n'
import { UI } from '@/lib/uiStrings'
import CharactersClient from './CharactersClient'
import PageHeader from '@/components/PageHeader/PageHeader'
import styles from './page.module.css'


export const dynamic = 'force-static'

export const metadata: Metadata = {
  title: 'Characters',
  description: 'Full character list for Genshin Impact with filters by element, weapon and rarity.',
}

async function getAllCharacters() {
  try {
    await connectDB()
    const characters = await Character.find({})
      .sort({ rarity: -1, name: 1 })
      .select('slug name element weaponType rarity thumbnail region')
      .lean()
    return characters as any[]
  } catch {
    return []
  }
}

export default async function CharactersPage() {
  const rawCharacters = await getAllCharacters()
  const withTranslations = await withAllTranslationsBatch(rawCharacters, 'character')
  const characters = JSON.parse(JSON.stringify(withTranslations))

  return (
    <div className={styles.page}>
      <PageHeader
        eyebrow="Genshin Impact"
        title={UI.nav_characters}
        subtitle={UI.chars_subtitle}
      />
      <div className="container section">
        <CharactersClient characters={characters} />
      </div>
    </div>
  )
}
