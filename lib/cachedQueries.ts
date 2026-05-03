import { unstable_cache } from 'next/cache'
import { connectDB } from './db'
import Weapon from './models/Weapon'
import Artifact from './models/Artifact'
import Item from './models/Item'
import Mob from './models/Mob'
import Character from './models/Character'
import Domain from './models/Domain'
import { withAllTranslationsBatch } from './i18n'

const TTL = 3600 // 1 hour

export const getCachedAllWeapons = unstable_cache(
  async () => {
    await connectDB()
    const raw = await Weapon.find({}).lean()
    const translated = await withAllTranslationsBatch(raw as any[], 'weapon')
    return JSON.parse(JSON.stringify(translated)) as any[]
  },
  ['weapons-all'],
  { revalidate: TTL, tags: ['weapons'] }
)

export const getCachedAllArtifacts = unstable_cache(
  async () => {
    await connectDB()
    const raw = await Artifact.find({}).lean()
    const translated = await withAllTranslationsBatch(raw as any[], 'artifact')
    return JSON.parse(JSON.stringify(translated)) as any[]
  },
  ['artifacts-all'],
  { revalidate: TTL, tags: ['artifacts'] }
)

export const getCachedAllItems = unstable_cache(
  async () => {
    await connectDB()
    const raw = await Item.find({}).lean()
    const translated = await withAllTranslationsBatch(raw as any[], 'item')
    return JSON.parse(JSON.stringify(translated)) as any[]
  },
  ['items-all'],
  { revalidate: TTL, tags: ['items'] }
)

export const getCachedAllMobs = unstable_cache(
  async () => {
    await connectDB()
    const raw = await Mob.find({}).lean()
    const translated = await withAllTranslationsBatch(raw as any[], 'mob')
    return JSON.parse(JSON.stringify(translated)) as any[]
  },
  ['mobs-all'],
  { revalidate: TTL, tags: ['mobs'] }
)

export const getCachedAllCharactersMini = unstable_cache(
  async () => {
    await connectDB()
    const raw = await Character.find({}, 'slug name namePt nameJa nameZh element thumbnail rarity').lean()
    const translated = await withAllTranslationsBatch(raw as any[], 'character')
    return JSON.parse(JSON.stringify(translated)) as any[]
  },
  ['characters-mini'],
  { revalidate: TTL, tags: ['characters'] }
)

export const getCachedCharacterSlugs = unstable_cache(
  async () => {
    await connectDB()
    const chars = await Character.find({}, 'slug').lean()
    return (chars as any[]).map((c) => c.slug as string)
  },
  ['character-slugs'],
  { revalidate: TTL, tags: ['characters'] }
)

export const getCachedWeaponSlugs = unstable_cache(
  async () => {
    await connectDB()
    const weapons = await Weapon.find({}, 'slug').lean()
    return (weapons as any[]).map((w) => w.slug as string)
  },
  ['weapon-slugs'],
  { revalidate: TTL, tags: ['weapons'] }
)

export const getCachedItemSlugs = unstable_cache(
  async () => {
    await connectDB()
    const items = await Item.find({}, 'slug').lean()
    return (items as any[]).map((i) => i.slug as string)
  },
  ['item-slugs'],
  { revalidate: TTL, tags: ['items'] }
)

export const getCachedArtifactSlugs = unstable_cache(
  async () => {
    await connectDB()
    const artifacts = await Artifact.find({}, 'slug').lean()
    return (artifacts as any[]).map((a) => a.slug as string)
  },
  ['artifact-slugs'],
  { revalidate: TTL, tags: ['artifacts'] }
)

export const getCachedMobSlugs = unstable_cache(
  async () => {
    await connectDB()
    const mobs = await Mob.find({}, 'slug').lean()
    return (mobs as any[]).map((m) => m.slug as string)
  },
  ['mob-slugs'],
  { revalidate: TTL, tags: ['mobs'] }
)

export const getCachedDomainSlugs = unstable_cache(
  async () => {
    await connectDB()
    const domains = await Domain.find({}, 'slug').lean()
    return (domains as any[]).map((d) => d.slug as string)
  },
  ['domain-slugs'],
  { revalidate: TTL, tags: ['domains'] }
)
