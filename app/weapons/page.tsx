import { publicData } from '@/lib/publicData'
import type { Metadata } from 'next'
import { connectDB } from '@/lib/db'
import Weapon from '@/lib/models/Weapon'
import Character from '@/lib/models/Character'
import { withAllTranslationsBatch } from '@/lib/i18n'
import { UI } from '@/lib/uiStrings'
import PageHeader from '@/components/PageHeader/PageHeader'
import WeaponsClient from './WeaponsClient'


export const dynamic = 'force-static'

export const metadata: Metadata = {
  title: 'Weapons',
  description: 'Complete weapon list for Genshin Impact.',
}

type CharInfo = { slug: string; name: string; thumbnail?: string; element?: string }

async function getWeapons() {
  try {
    await connectDB()
    const weapons = await Weapon.find({})
      .sort({ rarity: -1, name: 1 })
      .select('slug name type rarity baseAtk maxAtk subStat subStatValue passive thumbnail')
      .lean()
    return weapons as any[]
  } catch (error) {
    if (process.env.PAGES_EXPORT) throw error
    return []
  }
}

async function getCharactersByWeapon(): Promise<Record<string, CharInfo[]>> {
  try {
    await connectDB()

    // Build name → slug lookup from the weapons collection
    const allWeapons = await Weapon.find({}).select('slug name').lean() as any[]
    const nameToSlug = new Map<string, string>()
    for (const w of allWeapons) nameToSlug.set(w.name.toLowerCase(), w.slug)

    const chars = await Character.find({})
      .select('slug name thumbnail element builds.weapons')
      .lean() as any[]

    // map[weaponSlug] = [ { charInfo, bestPos } ] sorted by bestPos asc
    const raw: Record<string, { info: CharInfo; bestPos: number }[]> = {}

    for (const char of chars) {
      // Track the best (lowest) position this char recommends each weapon
      const bestPos = new Map<string, number>()
      for (const build of (char.builds ?? [])) {
        const weapons: string[] = build.weapons ?? []
        for (let i = 0; i < Math.min(weapons.length, 3); i++) {
          const wName = weapons[i]
          if (!wName) continue
          const wSlug = nameToSlug.get(wName.toLowerCase())
          if (!wSlug) continue
          const prev = bestPos.get(wSlug) ?? 99
          if (i < prev) bestPos.set(wSlug, i)
        }
      }
      const info: CharInfo = { slug: char.slug, name: char.name, thumbnail: char.thumbnail, element: char.element }
      for (const [wSlug, pos] of bestPos) {
        if (!raw[wSlug]) raw[wSlug] = []
        raw[wSlug].push({ info, bestPos: pos })
      }
    }

    // Sort each weapon's chars by bestPos (BIS first), send all so client can show +N
    const map: Record<string, CharInfo[]> = {}
    for (const [wSlug, entries] of Object.entries(raw)) {
      map[wSlug] = entries
        .sort((a, b) => a.bestPos - b.bestPos)
        .map(e => e.info)
    }
    return map
  } catch (error) {
    if (process.env.PAGES_EXPORT) throw error
    return {}
  }
}

export default async function WeaponsPage() {
  const [rawWeapons, charactersByWeapon] = await Promise.all([getWeapons(), getCharactersByWeapon()])
  const withTranslations = await withAllTranslationsBatch(rawWeapons, 'weapon')
  const weapons = publicData(withTranslations)
  const charsMap = publicData(charactersByWeapon)

  return (
    <div style={{ minHeight: '100vh' }}>
      <PageHeader
        eyebrow="Genshin Impact"
        title={UI.nav_weapons}
        subtitle={UI.weapons_subtitle}
      />
      <div className="container section">
        <WeaponsClient weapons={weapons} charactersByWeapon={charsMap} />
      </div>
    </div>
  )
}

