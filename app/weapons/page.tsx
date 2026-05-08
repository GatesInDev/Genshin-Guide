import type { Metadata } from 'next'
import { connectDB } from '@/lib/db'
import Weapon from '@/lib/models/Weapon'
import { withAllTranslationsBatch } from '@/lib/i18n'
import { UI } from '@/lib/uiStrings'
import PageHeader from '@/components/PageHeader/PageHeader'
import WeaponsClient from './WeaponsClient'


export const dynamic = 'force-static'

export const metadata: Metadata = {
  title: 'Weapons',
  description: 'Complete weapon list for Genshin Impact.',
}

async function getWeapons() {
  try {
    await connectDB()
    const weapons = await Weapon.find({})
      .sort({ rarity: -1, name: 1 })
      .select('slug name type rarity baseAtk maxAtk subStat subStatValue passive thumbnail')
      .lean()
    return weapons as any[]
  } catch { return [] }
}

export default async function WeaponsPage() {
  const rawWeapons = await getWeapons()
  const withTranslations = await withAllTranslationsBatch(rawWeapons, 'weapon')
  const weapons = JSON.parse(JSON.stringify(withTranslations))

  return (
    <div style={{ minHeight: '100vh' }}>
      <PageHeader
        eyebrow="Genshin Impact"
        title={UI.nav_weapons}
        subtitle={UI.weapons_subtitle}
      />
      <div className="container section">
        <WeaponsClient weapons={weapons} />
      </div>
    </div>
  )
}
