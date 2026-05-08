import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { connectDB } from '@/lib/db'
import Weapon from '@/lib/models/Weapon'
import Item from '@/lib/models/Item'
import Mob from '@/lib/models/Mob'
import Character from '@/lib/models/Character'
import { withAllTranslations, withAllTranslationsBatch } from '@/lib/i18n'
import { getCachedWeaponSlugs } from '@/lib/cachedQueries'
import WeaponPageClient from './WeaponPageClient'


interface Props { params: Promise<{ slug: string }> }

export const dynamicParams = false

export async function generateStaticParams() {
  const slugs = await getCachedWeaponSlugs()
  return slugs.map((slug) => ({ slug }))
}

async function getData(slug: string) {
  await connectDB()
  const weapon = await Weapon.findOne({ slug }).lean()
  if (!weapon) return null

  const matSlugs = new Set<string>(['mora'])
  ;(weapon.ascensionMaterials ?? []).forEach((m: any) => m.itemSlug && matSlugs.add(m.itemSlug))
  ;(weapon.ascensionPhases ?? []).forEach((p: any) =>
    p.materials?.forEach((m: any) => m.itemSlug && matSlugs.add(m.itemSlug))
  )

  const rawItems = await Item.find({ slug: { $in: Array.from(matSlugs) } })
    .select('slug name thumbnail rarity description droppedBy').lean()

  const mobSlugs = new Set<string>()
  rawItems.forEach((item: any) =>
    item.droppedBy?.forEach((d: any) => d.mobSlug && mobSlugs.add(d.mobSlug))
  )
  const mobs = await Mob.find({ slug: { $in: Array.from(mobSlugs) } })
    .select('slug name thumbnail').lean()

  const escapedName = weapon.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const chars = await Character.find({
    'builds.weapons': { $regex: escapedName, $options: 'i' }
  }).select('slug name namePt nameJa nameZh thumbnail element rarity').lean()

  const [translatedWeapon, translatedItems, translatedChars] = await Promise.all([
    withAllTranslations(weapon as any, 'weapon'),
    withAllTranslationsBatch(rawItems as any[], 'item'),
    withAllTranslationsBatch(chars as any[], 'character'),
  ])

  return {
    weapon:     JSON.parse(JSON.stringify(translatedWeapon)),
    items:      JSON.parse(JSON.stringify(translatedItems)),
    mobs:       JSON.parse(JSON.stringify(mobs)),
    characters: JSON.parse(JSON.stringify(translatedChars)),
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const data = await getData(slug)
  if (!data) return { title: 'Weapon not found' }

  const description =
    data.weapon.passive ??
    data.weapon.description ??
    `${data.weapon.type} ${data.weapon.rarity}★ weapon in Genshin Impact.`

  return {
    title: data.weapon.name,
    description,
    openGraph: {
      title: `${data.weapon.name} | Teyvat Archive`,
      description,
      images: data.weapon.thumbnail
        ? [{ url: data.weapon.thumbnail, width: 256, height: 256, alt: data.weapon.name }]
        : [],
    },
    twitter: {
      card: 'summary',
      title: `${data.weapon.name} | Teyvat Archive`,
      description,
      images: data.weapon.thumbnail ? [data.weapon.thumbnail] : [],
    },
  }
}

export default async function WeaponDetailPage({ params }: Props) {
  const { slug } = await params
  const data = await getData(slug)
  if (!data) notFound()
  return <WeaponPageClient weapon={data.weapon} items={data.items} mobs={data.mobs} characters={data.characters} />
}
