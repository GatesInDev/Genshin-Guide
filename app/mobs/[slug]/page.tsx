import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { connectDB } from '@/lib/db'
import Mob from '@/lib/models/Mob'
import Item from '@/lib/models/Item'
import { withAllTranslations, withAllTranslationsBatch } from '@/lib/i18n'
import { getCachedMobSlugs } from '@/lib/cachedQueries'
import MobDetailClient from './MobDetailClient'


interface Props { params: Promise<{ slug: string }> }

export const dynamicParams = true

export async function generateStaticParams() {
  try {
    const slugs = await getCachedMobSlugs()
    return slugs.map((slug) => ({ slug }))
  } catch {
    console.warn('[generateStaticParams] mobs: could not reach MongoDB — pages will render on demand')
    return []
  }
}

async function getData(slug: string) {
  await connectDB()
  const mob = await Mob.findOne({ slug }).lean()
  if (!mob) return null

  const hasTiers = ((mob as any).drops ?? []).length > 0
  let rawItems: any[]

  if (hasTiers) {
    const allSlugs = [...new Set<string>(
      (mob as any).drops!.flatMap((tier: any) => tier.items.map((i: any) => i.itemSlug as string))
    )]
    rawItems = await Item.find({ slug: { $in: allSlugs } })
      .select('slug name rarity thumbnail')
      .lean()
  } else {
    rawItems = await Item.find({ 'droppedBy.mobSlug': slug })
      .select('slug name rarity thumbnail droppedBy')
      .sort({ rarity: -1, name: 1 })
      .lean()
  }

  let rawPhaseItems: any[] = []
  if ((mob as any).type === 'weekly') {
    const phaseSlugs = [...new Set<string>(
      ((mob as any).weeklyPhases ?? []).flatMap((p: any) => p.items.map((i: any) => i.itemSlug as string))
    )]
    rawPhaseItems = phaseSlugs.length
      ? await Item.find({ slug: { $in: phaseSlugs } }).select('slug name rarity thumbnail').lean()
      : []
  }

  const [translatedMob, translatedItems, translatedPhaseItems] = await Promise.all([
    withAllTranslations(mob as any, 'mob'),
    withAllTranslationsBatch(rawItems, 'item'),
    withAllTranslationsBatch(rawPhaseItems, 'item'),
  ])

  return {
    mob:              JSON.parse(JSON.stringify(translatedMob)),
    items:            JSON.parse(JSON.stringify(translatedItems)),
    hasTiers,
    weeklyPhaseItems: JSON.parse(JSON.stringify(translatedPhaseItems)),
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  await connectDB()
  const mob = await Mob.findOne({ slug }).lean()
  if (!mob) return { title: 'Enemy not found' }
  const name = (mob as any).name as string
  const description =
    (mob as any).description ?? `${name} drops, locations and stats in Genshin Impact.`
  return {
    title: name,
    description,
    openGraph: {
      title: `${name} | Teyvat Archive`,
      description,
      images: (mob as any).thumbnail
        ? [{ url: (mob as any).thumbnail, width: 256, height: 256, alt: name }]
        : [],
    },
    twitter: { card: 'summary', title: `${name} | Teyvat Archive`, description },
  }
}

export default async function MobPage({ params }: Props) {
  const { slug } = await params
  const data = await getData(slug)
  if (!data) notFound()
  return (
    <MobDetailClient
      mob={data.mob}
      items={data.items}
      hasTiers={data.hasTiers}
      weeklyPhaseItems={data.weeklyPhaseItems}
    />
  )
}
