import { publicData } from '@/lib/publicData'
import type { Metadata } from 'next'
import { cleanForLookup } from '@/lib/buildName'
import Link from 'next/link'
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

export const dynamicParams = false

export async function generateStaticParams() {
  const slugs = await getCachedCharacterSlugs()
  return [
    ...slugs.map((slug) => ({ slug })),
    { slug: 'aether' },
    { slug: 'lumine' },
  ]
}

const getCharacter = cache(async (slug: string) => {
  await connectDB()
  const raw = await Character.findOne({ slug }).lean()
  if (!raw) return null
  const translated = await withAllTranslations(raw as any, 'character')
  return publicData(translated)
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const ch = await getCharacter(TRAVELER_ALIASES.has(slug) ? 'traveler' : slug)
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

  if (TRAVELER_ALIASES.has(slug)) {
    if (!process.env.PAGES_EXPORT) redirect('/characters/traveler')
    return <>
      <meta httpEquiv="refresh" content="0;url=../traveler/" />
      <Link href="/characters/traveler">Traveler</Link>
    </>
  }

  const [ch, weapons, artifacts, materials, mobs, allChars] = await Promise.all([
    getCharacter(slug),
    getCachedAllWeapons(),
    getCachedAllArtifacts(),
    getCachedAllItems(),
    getCachedAllMobs(),
    getCachedAllCharactersMini(),
  ])

  if (!ch) notFound()

  // Traveler builds and talent costs vary by element.
  const builds = [ch, ...(ch.variants ?? [])].flatMap(entry => entry.builds ?? [])
  const weaponNames = new Set(builds.flatMap(build => (build.weapons ?? []).map(cleanForLookup)))
  const artifactNames = new Set(builds.flatMap(build =>
    (build.artifacts ?? []).flatMap((entry: string) => entry.split('|').map(cleanForLookup))
  ))
  // Legacy ascension tables also refer to materials by name inside free-form text.
  const text = JSON.stringify(ch).toLowerCase()
  const usedMaterials = materials.filter(item => item.slug === 'mora'
    || text.includes(item.slug) || text.includes(item.name.toLowerCase())
    || / (sliver|fragment|chunk|gemstone)$/i.test(item.name)
    || /^(teachings of|guide to|philosophies of) /i.test(item.name))
  const dropSources = new Set(usedMaterials.flatMap(item =>
    (item.droppedBy ?? []).map((drop: { mobSlug: string }) => drop.mobSlug)
  ))

  return (
    <Suspense fallback={null}>
      <CharacterPageClient
        ch={ch}
        weapons={weapons.filter(w => weaponNames.has(w.name.toLowerCase()))}
        artifacts={artifacts.filter(a => artifactNames.has(a.name.toLowerCase()))}
        materials={usedMaterials}
        mobs={mobs.filter(m => dropSources.has(m.slug))}
        allChars={allChars}
      />
    </Suspense>
  )
}

