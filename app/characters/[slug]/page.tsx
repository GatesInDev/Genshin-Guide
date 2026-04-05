import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { connectDB } from '@/lib/db'
import Character from '@/lib/models/Character'
import Weapon from '@/lib/models/Weapon'
import Artifact from '@/lib/models/Artifact'
import Item from '@/lib/models/Item'
import Mob from '@/lib/models/Mob'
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

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const ch = await getCharacter(slug)
  if (!ch) return { title: 'Personagem não encontrado' }
  return {
    title: `${ch.name} — Genshin Guide`,
    description: ch.descriptionPt ?? ch.description,
  }
}

export default async function CharacterDetailPage({ params }: Props) {
  const { slug } = await params
  const [raw, rawWeapons, rawArtifacts, rawItems, rawMobs] = await Promise.all([
    getCharacter(slug), getAllWeapons(), getAllArtifacts(), getAllItems(), getAllMobs()
  ])
  if (!raw) notFound()

  // Serialize Mongoose docs → plain JSON before passing to Client Component
  const ch = JSON.parse(JSON.stringify(raw))
  const weapons = JSON.parse(JSON.stringify(rawWeapons))
  const artifacts = JSON.parse(JSON.stringify(rawArtifacts))
  const materials = JSON.parse(JSON.stringify(rawItems))
  const mobs = JSON.parse(JSON.stringify(rawMobs))

  return <CharacterPageClient ch={ch} weapons={weapons} artifacts={artifacts} materials={materials} mobs={mobs} />
}
