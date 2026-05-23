import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { connectDB } from '@/lib/db'
import Domain from '@/lib/models/Domain'
import Item from '@/lib/models/Item'
import Artifact from '@/lib/models/Artifact'
import { withAllTranslations, withAllTranslationsBatch } from '@/lib/i18n'
import { getCachedDomainSlugs } from '@/lib/cachedQueries'
import DomainDetailClient from './DomainDetailClient'


interface Props { params: Promise<{ slug: string }> }

export const dynamicParams = true

export async function generateStaticParams() {
  try {
    const slugs = await getCachedDomainSlugs()
    return slugs.map((slug) => ({ slug }))
  } catch {
    console.warn('[generateStaticParams] domains: could not reach MongoDB — pages will render on demand')
    return []
  }
}

const TYPE_COLOR: Record<string, string> = {
  artifacts:        '#c8a85a',
  talent:           '#5b8dee',
  weapon_ascension: '#4ec99a',
  trounce:          '#ef7a40',
  one_time:         '#8892a8',
}

interface DropEntry {
  slug: string; name: string; namePt?: string; nameJa?: string; nameZh?: string
  thumbnail?: string; kind: 'item' | 'artifact'
}

async function getData(slug: string) {
  await connectDB()
  const domain = await Domain.findOne({ slug }).lean()
  if (!domain) return null

  const phaseSlugs = ((domain as any).unlockLevels ?? [])
    .flatMap((lv: any) => (lv.drops ?? []).map((d: any) => d.itemSlug as string))
  const weeklySlugs = ((domain as any).weeklyGroups ?? [])
    .flatMap((g: any) => (g.drops ?? []).map((d: any) => d.itemSlug as string))

  const unique = [...new Set([...phaseSlugs, ...weeklySlugs].filter(Boolean))]

  const [rawItems, rawArtifacts] = unique.length
    ? await Promise.all([
        Item.find({ slug: { $in: unique } }).select('slug name thumbnail').lean(),
        Artifact.find({ slug: { $in: unique } }).select('slug name thumbnail').lean(),
      ])
    : [[], []]

  const [translatedItems, translatedArtifacts, translatedDomain] = await Promise.all([
    rawItems.length ? withAllTranslationsBatch(rawItems as any[], 'item') : Promise.resolve([]),
    rawArtifacts.length ? withAllTranslationsBatch(rawArtifacts as any[], 'artifact') : Promise.resolve([]),
    withAllTranslations(domain as any, 'domain'),
  ])

  const dropIndex: Record<string, DropEntry> = {}
  for (const i of translatedItems as any[])
    dropIndex[i.slug] = { slug: i.slug, name: i.name, namePt: i.namePt, nameJa: i.nameJa, nameZh: i.nameZh, thumbnail: i.thumbnail, kind: 'item' }
  for (const a of translatedArtifacts as any[])
    dropIndex[a.slug] = { slug: a.slug, name: a.name, namePt: a.namePt, nameJa: a.nameJa, nameZh: a.nameZh, thumbnail: a.thumbnail, kind: 'artifact' }

  return {
    domain:    JSON.parse(JSON.stringify(translatedDomain)),
    dropIndex: JSON.parse(JSON.stringify(dropIndex)),
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const data = await getData(slug)
  if (!data) return { title: 'Domain not found' }
  const description =
    data.domain.description ??
    `${data.domain.name} — ${(data.domain.types ?? []).join(', ')} domain in Genshin Impact.`
  return {
    title: data.domain.name,
    description,
    openGraph: { title: `${data.domain.name} | Teyvat Archive`, description },
    twitter: { card: 'summary', title: `${data.domain.name} | Teyvat Archive`, description },
  }
}

export default async function DomainDetailPage({ params }: Props) {
  const { slug } = await params
  const data = await getData(slug)
  if (!data) notFound()

  const primaryType = (data.domain.types ?? [])[0] ?? 'other'
  const accentColor = TYPE_COLOR[primaryType] ?? '#8892a8'

  return (
    <DomainDetailClient
      domain={data.domain}
      dropIndex={data.dropIndex}
      accentColor={accentColor}
    />
  )
}
