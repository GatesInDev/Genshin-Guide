import { publicData } from '@/lib/publicData'
import { cache } from 'react'
import { connectDB } from './db'
import Weapon from './models/Weapon'
import Artifact from './models/Artifact'
import Item from './models/Item'
import Mob from './models/Mob'
import Character from './models/Character'
import Domain from './models/Domain'
import { withAllTranslationsBatch } from './i18n'

export const getCachedAllWeapons = cache(async () => {
  await connectDB()
  const raw = await Weapon.find({}).lean()
  const translated = await withAllTranslationsBatch(raw as any[], 'weapon')
  return publicData(translated) as any[]
})

export const getCachedAllArtifacts = cache(async () => {
  await connectDB()
  const raw = await Artifact.find({}).lean()
  const translated = await withAllTranslationsBatch(raw as any[], 'artifact')
  return publicData(translated) as any[]
})

export const getCachedAllItems = cache(async () => {
  await connectDB()
  const raw = await Item.find({}).lean()
  const translated = await withAllTranslationsBatch(raw as any[], 'item')
  return publicData(translated) as any[]
})

export const getCachedAllMobs = cache(async () => {
  await connectDB()
  const raw = await Mob.find({}).lean()
  const translated = await withAllTranslationsBatch(raw as any[], 'mob')
  return publicData(translated) as any[]
})

export const getCachedAllCharactersMini = cache(async () => {
  await connectDB()
  const raw = await Character.find({}, 'slug name namePt nameJa nameZh element thumbnail rarity').lean()
  const translated = await withAllTranslationsBatch(raw as any[], 'character')
  // A team chip only displays the portrait, element, rarity and localized name.
  // Translation documents also contain entire talent and constellation descriptions.
  const cards = translated.map(({ slug, name, namePt, nameJa, nameZh, element, thumbnail, rarity }) =>
    ({ slug, name, namePt, nameJa, nameZh, element, thumbnail, rarity }))
  return publicData(cards) as any[]
})

export const getCachedCharacterSlugs = cache(async () => {
  await connectDB()
  const chars = await Character.find({}, 'slug').lean()
  return (chars as any[]).map((c) => c.slug as string)
})

export const getCachedWeaponSlugs = cache(async () => {
  await connectDB()
  const weapons = await Weapon.find({}, 'slug').lean()
  return (weapons as any[]).map((w) => w.slug as string)
})

export const getCachedItemSlugs = cache(async () => {
  await connectDB()
  const items = await Item.find({}, 'slug').lean()
  return (items as any[]).map((i) => i.slug as string)
})

export const getCachedArtifactSlugs = cache(async () => {
  await connectDB()
  const artifacts = await Artifact.find({}, 'slug').lean()
  return (artifacts as any[]).map((a) => a.slug as string)
})

export const getCachedMobSlugs = cache(async () => {
  await connectDB()
  const mobs = await Mob.find({}, 'slug').lean()
  return (mobs as any[]).map((m) => m.slug as string)
})

export const getCachedDomainSlugs = cache(async () => {
  await connectDB()
  const domains = await Domain.find({}, 'slug').lean()
  return (domains as any[]).map((d) => d.slug as string)
})

