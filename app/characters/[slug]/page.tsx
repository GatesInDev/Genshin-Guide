import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { unstable_cache } from 'next/cache'
import { connectDB } from '@/lib/db'
import Character from '@/lib/models/Character'
import { withAllTranslations } from '@/lib/i18n'
import {
  getCachedAllWeapons,
  getCachedAllArtifacts,
  getCachedAllItems,
  getCachedAllMobs,
  getCachedAllCharactersMini,
  getCachedCharacterSlugs,
} from '@/lib/cachedQueries'
import CharacterPageClient from './CharacterPageClient'

export const revalidate = 3600

interface Props { params: Promise<{ slug: string }> }

const getCharacter = (slug: string) =>
  unstable_cache(
    async () => {
      await connectDB()
      const raw = await Character.findOne({ slug }).lean()
      if (!raw) return null
      const translated = await withAllTranslations(raw as any, 'character')
      return JSON.parse(JSON.stringify(translated))
    },
    [`character-${slug}`],
    { revalidate: 3600, tags: ['characters', `character-${slug}`] }
  )()

export async function generateStaticParams() {
  const slugs = await getCachedCharacterSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const ch = await getCharacter(slug)
  if (!ch) return { title: 'Character not found' }

  const description =
    ch.description ??
    `${ch.name} builds, talents, ascension materials and tier for Genshin Impact.`

  return {
    title: ch.name,
    description,
    openGraph: {
      title: `${ch.name} | Teyvat Archive`,
      description,
      images: ch.thumbnail ? [{ url: ch.thumbnail, width: 256, height: 256, alt: ch.name }] : [],
    },
    twitter: {
      card: 'summary',
      title: `${ch.name} | Teyvat Archive`,
      description,
      images: ch.thumbnail ? [ch.thumbnail] : [],
    },
  }
}

export default async function CharacterDetailPage({ params }: Props) {
  const { slug } = await params

  const [ch, weapons, artifacts, materials, mobs, allChars] = await Promise.all([
    getCharacter(slug),
    getCachedAllWeapons(),
    getCachedAllArtifacts(),
    getCachedAllItems(),
    getCachedAllMobs(),
    getCachedAllCharactersMini(),
  ])

  if (!ch) notFound()

  return (
    <CharacterPageClient
      ch={ch}
      weapons={weapons}
      artifacts={artifacts}
      materials={materials}
      mobs={mobs}
      allChars={allChars}
    />
  )
}
