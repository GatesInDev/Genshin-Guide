import { publicData } from '@/lib/publicData'
import type { Metadata } from 'next'
import { connectDB } from '@/lib/db'
import Character from '@/lib/models/Character'
import { withAllTranslationsBatch } from '@/lib/i18n'
import { UI } from '@/lib/uiStrings'
import CharactersClient from './CharactersClient'
import PageHeader from '@/components/PageHeader/PageHeader'
import styles from './page.module.css'

// eslint-disable-next-line @typescript-eslint/no-require-imports
const genshinDb = require('genshin-db')

const DB_LANG: Record<string, string> = { pt: 'Portuguese', ja: 'Japanese', zh: 'ChineseSimplified' }
const TALENT_KEY: Record<string, string> = { Normal: 'combat1', Skill: 'combat2', Burst: 'combat3' }

function enrichTalentNames(chars: any[]): any[] {
  return chars.map(char => {
    if (!char.talents?.length) return char
    const loc: Record<string, any> = {}
    for (const [locale, dbLang] of Object.entries(DB_LANG)) {
      try { loc[locale] = genshinDb.talents(char.name, { resultLanguage: dbLang }) } catch { /* skip */ }
    }
    return {
      ...char,
      talents: char.talents.map((t: any) => {
        const key = TALENT_KEY[t.type]
        if (!key) return t
        return {
          ...t,
          namePt: loc.pt?.[key]?.name ?? t.name,
          nameJa: loc.ja?.[key]?.name ?? t.name,
          nameZh: loc.zh?.[key]?.name ?? t.name,
        }
      }),
    }
  })
}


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
      .select('slug name element weaponType rarity tier thumbnail region talents.type talents.name talents.icon talents.videoUrl')
      .lean()
    return enrichTalentNames(characters as any[])
  } catch (error) {
    if (process.env.PAGES_EXPORT) throw error
    return []
  }
}

export default async function CharactersPage() {
  const rawCharacters = await getAllCharacters()
  const withTranslations = await withAllTranslationsBatch(rawCharacters, 'character')
  const characters = publicData(withTranslations)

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

