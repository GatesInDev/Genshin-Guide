import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { connectDB } from '@/lib/db'
import Character from '@/lib/models/Character'
import Weapon from '@/lib/models/Weapon'
import Artifact from '@/lib/models/Artifact'
import Item from '@/lib/models/Item'
import Mob from '@/lib/models/Mob'
import { withAllTranslations, withAllTranslationsBatch } from '@/lib/i18n'
import CharacterPageClient from './CharacterPageClient'

interface Props { params: Promise<{ slug: string }> }

async function getCharacter(slug: string) {
  try {
    await connectDB()
    return await Character.findOne({ slug }).lean()
  } catch { return null }
}

async function getAllWeapons() {
  try {
    await connectDB()
    return await Weapon.find({}).lean()
  } catch { return [] }
}

async function getAllArtifacts() {
  try {
    await connectDB()
    return await Artifact.find({}).lean()
  } catch { return [] }
}

async function getAllItems() {
  try {
    await connectDB()
    return await Item.find({}).lean()
  } catch { return [] }
}

async function getAllMobs() {
  try {
    await connectDB()
    return await Mob.find({}).lean()
  } catch { return [] }
}

async function getAllCharactersMini() {
  try {
    await connectDB()
    return await Character.find({}, 'slug name namePt nameJa nameZh element thumbnail rarity').lean()
  } catch { return [] }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const ch = await getCharacter(slug)
  if (!ch) return { title: 'Personagem não encontrado' }
  return {
    title: `${ch.name} — Teyvat Archive`,
    description: ch.description,
  }
}

export default async function CharacterDetailPage({ params }: Props) {
  const { slug } = await params
  const [rawCh, rawWeapons, rawArtifacts, rawItems, rawMobs, rawAllChars] = await Promise.all([
    getCharacter(slug), getAllWeapons(), getAllArtifacts(), getAllItems(), getAllMobs(), getAllCharactersMini()
  ])
  if (!rawCh) notFound()

  const [translatedCh, translatedWeapons, translatedArtifacts, translatedItems, translatedMobs, translatedAllChars] =
    await Promise.all([
      withAllTranslations(rawCh as any, 'character'),
      withAllTranslationsBatch(rawWeapons as any[], 'weapon'),
      withAllTranslationsBatch(rawArtifacts as any[], 'artifact'),
      withAllTranslationsBatch(rawItems as any[], 'item'),
      withAllTranslationsBatch(rawMobs as any[], 'mob'),
      withAllTranslationsBatch(rawAllChars as any[], 'character'),
    ])

  const ch        = JSON.parse(JSON.stringify(translatedCh))
  const weapons   = JSON.parse(JSON.stringify(translatedWeapons))
  const artifacts = JSON.parse(JSON.stringify(translatedArtifacts))
  const materials = JSON.parse(JSON.stringify(translatedItems))
  const mobs      = JSON.parse(JSON.stringify(translatedMobs))
  const allChars  = JSON.parse(JSON.stringify(translatedAllChars))

  return <CharacterPageClient ch={ch} weapons={weapons} artifacts={artifacts} materials={materials} mobs={mobs} allChars={allChars} />
}
