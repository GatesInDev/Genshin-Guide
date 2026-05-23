import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { cache, Suspense } from 'react'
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


interface Props { params: Promise<{ slug: string }> }

export const dynamicParams = true

export async function generateStaticParams() {
  try {
    const slugs = await getCachedCharacterSlugs()
    return [
      ...slugs.map((slug) => ({ slug })),
      { slug: 'aether' },
      { slug: 'lumine' },
    ]
  } catch {
    console.warn('[generateStaticParams] characters: could not reach MongoDB — pages will render on demand')
    return [{ slug: 'aether' }, { slug: 'lumine' }]
  }
}

const getCharacter = cache(async (slug: string) => {
  await connectDB()
  const raw = await Character.findOne({ slug }).lean()
  if (!raw) return null
  const translated = await withAllTranslations(raw as any, 'character')
  return JSON.parse(JSON.stringify(translated))
})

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

const TRAVELER_ALIASES = new Set(['aether', 'lumine'])

export default async function CharacterDetailPage({ params }: Props) {
  const { slug } = await params

  if (TRAVELER_ALIASES.has(slug)) redirect('/characters/traveler')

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
    <Suspense fallback={null}>
      <CharacterPageClient
        ch={ch}
        weapons={weapons}
        artifacts={artifacts}
        materials={materials}
        mobs={mobs}
        allChars={allChars}
      />
    </Suspense>
  )
}
