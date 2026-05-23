import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { connectDB } from '@/lib/db'
import Artifact from '@/lib/models/Artifact'
import Character from '@/lib/models/Character'
import Domain from '@/lib/models/Domain'
import { withAllTranslations, withAllTranslationsBatch } from '@/lib/i18n'
import { getCachedArtifactSlugs } from '@/lib/cachedQueries'
import ArtifactDetailClient from './ArtifactDetailClient'


interface Props { params: Promise<{ slug: string }> }

export const dynamicParams = true

export async function generateStaticParams() {
  try {
    const slugs = await getCachedArtifactSlugs()
    return slugs.map((slug) => ({ slug }))
  } catch {
    console.warn('[generateStaticParams] artifacts: could not reach MongoDB — pages will render on demand')
    return []
  }
}

async function getData(slug: string) {
  await connectDB()
  const artifact = await Artifact.findOne({ slug }).lean()
  if (!artifact) return null
  const [rawUsers, domains] = await Promise.all([
    Character.find({ 'builds.artifacts': (artifact as any).name })
      .select('slug name namePt nameJa nameZh thumbnail element rarity weaponType tier talents.type talents.name talents.icon talents.videoUrl').lean(),
    Domain.find({ 'unlockLevels.drops.itemSlug': slug })
      .select('slug name thumbnail types region').lean(),
  ])

  const [translatedArtifact, translatedUsers] = await Promise.all([
    withAllTranslations(artifact as any, 'artifact'),
    withAllTranslationsBatch(rawUsers as any[], 'character'),
  ])

  return {
    artifact: JSON.parse(JSON.stringify(translatedArtifact)),
    users:    JSON.parse(JSON.stringify(translatedUsers)),
    domains:  JSON.parse(JSON.stringify(domains)),
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const data = await getData(slug)
  if (!data) return { title: 'Artifact not found' }
  const description =
    data.artifact.set2Bonus ?? `${data.artifact.name} artifact set for Genshin Impact.`
  return {
    title: data.artifact.name,
    description,
    openGraph: {
      title: `${data.artifact.name} | Teyvat Archive`,
      description,
      images: data.artifact.thumbnail
        ? [{ url: data.artifact.thumbnail, width: 256, height: 256, alt: data.artifact.name }]
        : [],
    },
    twitter: { card: 'summary', title: `${data.artifact.name} | Teyvat Archive`, description },
  }
}

export default async function ArtifactDetailPage({ params }: Props) {
  const { slug } = await params
  const data = await getData(slug)
  if (!data) notFound()
  return <ArtifactDetailClient artifact={data.artifact} users={data.users} domains={data.domains} />
}
