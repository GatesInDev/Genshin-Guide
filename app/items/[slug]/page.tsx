import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { connectDB } from '@/lib/db'
import Item from '@/lib/models/Item'
import Mob from '@/lib/models/Mob'
import Domain from '@/lib/models/Domain'
import { withAllTranslations, withAllTranslationsBatch } from '@/lib/i18n'
import { getCachedItemSlugs } from '@/lib/cachedQueries'
import ItemDetailClient from './ItemDetailClient'


interface Props { params: Promise<{ slug: string }> }

export const dynamicParams = true

export async function generateStaticParams() {
  try {
    const slugs = await getCachedItemSlugs()
    return slugs.map((slug) => ({ slug }))
  } catch {
    console.warn('[generateStaticParams] items: could not reach MongoDB — pages will render on demand')
    return []
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  await connectDB()
  const item = await Item.findOne({ slug }).lean()
  if (!item) return { title: 'Item not found' }
  const name = (item as any).name as string
  const description =
    (item as any).description ?? `${name} — ascension and talent material in Genshin Impact.`
  return {
    title: name,
    description,
    openGraph: {
      title: `${name} | Teyvat Archive`,
      description,
      images: (item as any).thumbnail
        ? [{ url: (item as any).thumbnail, width: 256, height: 256, alt: name }]
        : [],
    },
    twitter: { card: 'summary', title: `${name} | Teyvat Archive`, description },
  }
}

export default async function ItemDetailPage({ params }: Props) {
  const { slug } = await params
  await connectDB()

  const rawItem = await Item.findOne({ slug }).lean()
  if (!rawItem) notFound()

  const translatedItem = await withAllTranslations(rawItem as any, 'item')
  const item = JSON.parse(JSON.stringify(translatedItem))

  const mobSlugs   = (item.droppedBy ?? []).map((d: any) => d.mobSlug).filter(Boolean)
  const craftSlugs = (item.craftRecipes ?? []).flatMap((r: any) => r.inputs?.map((i: any) => i.itemSlug) ?? [])

  const domainQuery = (item.domainSlugs ?? []).length > 0
    ? Domain.find({ slug: { $in: item.domainSlugs } }).select('slug name thumbnail region').lean()
    : Domain.find({ 'unlockLevels.drops.itemSlug': slug }).select('slug name thumbnail region').lean()

  const [rawMobs, rawDomains, rawCraftItems] = await Promise.all([
    mobSlugs.length ? Mob.find({ slug: { $in: mobSlugs } }).lean() : Promise.resolve([]),
    domainQuery,
    craftSlugs.length ? Item.find({ slug: { $in: craftSlugs } }).select('slug name thumbnail rarity type description').lean() : Promise.resolve([]),
  ])

  const translatedMobs       = await withAllTranslationsBatch(rawMobs as any[], 'mob')
  const translatedCraftItems = await withAllTranslationsBatch(rawCraftItems as any[], 'item')

  return (
    <ItemDetailClient
      item={item}
      mobs={JSON.parse(JSON.stringify(translatedMobs))}
      domains={JSON.parse(JSON.stringify(rawDomains))}
      craftItems={JSON.parse(JSON.stringify(translatedCraftItems))}
    />
  )
}
