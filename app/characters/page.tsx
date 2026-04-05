import type { Metadata } from 'next'
import { connectDB } from '@/lib/db'
import Character from '@/lib/models/Character'
import CharactersClient from './CharactersClient'
import styles from './page.module.css'

export const metadata: Metadata = {
  title: 'Personagens / Characters',
  description:
    'Lista completa de personagens de Genshin Impact com filtros por elemento, arma e raridade. Full character list for Genshin Impact.',
}

async function getAllCharacters() {
  try {
    await connectDB()
    const characters = await Character.find({})
      .sort({ rarity: -1, name: 1 })
      .select('slug name namePt element weaponType rarity thumbnail region regionPt')
      .lean()
    return characters
  } catch {
    return []
  }
}

export default async function CharactersPage() {
  const rawCharacters = await getAllCharacters()
  // Serialize to plain objects — Mongoose ObjectIds have toJSON() which Next.js can't pass to Client Components
  const characters = JSON.parse(JSON.stringify(rawCharacters))

  return (
    <div className={styles.page}>
      {/* Page header */}
      <div className={styles.header}>
        <div className="container">
          <span className={styles.eyebrow}>Genshin Impact</span>
          <h1 className={styles.title}>
            Personagens / <span className="text-gold">Characters</span>
          </h1>
          <p className={styles.subtitle}>
            Explore todos os personagens, filtre por elemento, arma e raridade.
            <br />
            Browse all characters, filter by element, weapon and rarity.
          </p>
        </div>
      </div>

      <div className="container section">
        <CharactersClient characters={characters as any} />
      </div>

    </div>
  )
}
