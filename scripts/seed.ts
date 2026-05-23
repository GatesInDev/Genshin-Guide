/**
 * Seed script — populates MongoDB from the genshin-db npm package.
 *
 * Run with:  npx tsx scripts/seed.ts
 * Requires .env.local with MONGODB_URI set.
 */

import * as dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

import mongoose from 'mongoose'
import * as db from 'genshin-db'

// ── Mongoose models ────────────────────────────────────────────────
import Character  from '../lib/models/Character'
import Weapon     from '../lib/models/Weapon'
import Artifact   from '../lib/models/Artifact'
import Item       from '../lib/models/Item'
import Mob        from '../lib/models/Mob'
import Domain     from '../lib/models/Domain'
import Translation from '../lib/models/Translation'

// ── Helpers ────────────────────────────────────────────────────────

const MONTH_NAMES = ['january','february','march','april','may','june','july','august','september','october','november','december']

function parseBirthday(bday: string | undefined): string | undefined {
  if (!bday) return undefined
  const parts = bday.trim().split(' ')
  if (parts.length === 2) {
    const idx = MONTH_NAMES.indexOf(parts[0].toLowerCase())
    if (idx >= 0) return `${idx + 1}/${parts[1]}`
  }
  return bday
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/['‘’]/g, '')  // strip straight + curly apostrophes before splitting
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function enkaUrl(icon: string): string {
  return `https://enka.network/ui/${icon}.png`
}

// Monster icons live in a /monster/ subdirectory on yatta (enka has ~44% 404s for newer enemies)
function mobIconUrl(icon: string): string {
  return `https://gi.yatta.moe/assets/UI/monster/${icon}.png`
}

/** Map genshin-db domainType → our domain types array */
function domainTypeMap(type: string): string[] {
  if (type === 'UI_ABYSSUS_RELIC')          return ['artifacts']
  if (type === 'UI_ABYSSUS_WEAPON_PROMOTE') return ['weapon_ascension']
  if (type === 'UI_ABYSSUS_AVATAR_PROUD')   return ['talent']
  return ['one_time']
}

/** Map genshin-db material typeText → our Item type enum */
function itemTypeMap(typeText: string | undefined): string {
  if (!typeText) return 'other'
  const t = typeText.toLowerCase()
  if (t.includes('local specialty'))           return 'local'
  if (t.includes('character talent material')) return 'book'
  if (t.includes('character ascension'))       return 'gem'
  if (t.includes('character level-up'))        return 'boss'   // boss-specific drops (e.g. Hurricane Seed)
  if (t.includes('weapon ascension'))          return 'other'
  if (t.includes('character and weapon enhancement') || t.includes('weapon enhancement')) return 'common'
  return 'other'
}

/**
 * Determine mob type from genshin-db enemy data.
 * Weekly bosses share enemyType BOSS in genshin-db, so we check by name first.
 */
const WEEKLY_BOSS_NAMES = new Set([
  'Stormterror',
  'Lupus Boreas, Dominator of Wolves',
  'Childe',
  'Azhdaha',
  'La Signora',
  'Magatsu Mitake Narukami no Mikoto',
  "Guardian of Apep's Oasis",
  'The Knave',
  'The Doctor',
])

function mobTypeMap(enemyName: string, enemyType: string): 'common' | 'elite' | 'boss' | 'weekly' {
  if (WEEKLY_BOSS_NAMES.has(enemyName)) return 'weekly'
  if (enemyType === 'BOSS')  return 'boss'
  if (enemyType === 'ELITE') return 'elite'
  return 'common'
}

/** Convert "Grain of Aerosiderite" → "grain-of-aerosiderite" */
function nameToSlug(name: string): string {
  return slugify(name)
}

const SKIP_REWARDS = new Set(['Adventure EXP', 'Mora', 'Companionship EXP', 'Primogem'])

// Level tiers for common/elite enemies (keyed by material rarity 1–3)
const ENEMY_TIER_RANGES: Record<number, { tier: string; minLevel?: number; maxLevel?: number }> = {
  1: { tier: 'Lv. 1–39',  minLevel: 1,  maxLevel: 39 },
  2: { tier: 'Lv. 40–59', minLevel: 40, maxLevel: 59 },
  3: { tier: 'Lv. 60+',   minLevel: 60 },
}

// Only these material types are meaningful boss/elite drops (excludes EXP items, consumables, artifacts)
const BOSS_RELEVANT_TYPES = new Set(['Character Level-Up Material', 'Character Ascension Material'])

// Universal weekly boss phase ladder — applies to all 9 weekly bosses.
// Gem grades available per phase scale with World Level progression.
const WEEKLY_PHASE_TEMPLATES = [
  { label: 'Phase I',   unlockAR: 20, bossMatsCount: '×1',   gemGrades: [2] as number[]       },
  { label: 'Phase II',  unlockAR: 35, bossMatsCount: '×1',   gemGrades: [2, 3] as number[]    },
  { label: 'Phase III', unlockAR: 50, bossMatsCount: '×2–3', gemGrades: [3, 4] as number[]    },
  { label: 'Phase IV',  unlockAR: 60, bossMatsCount: '×3–4', gemGrades: [4, 5] as number[]    },
]

/**
 * Build IWeeklyPhase[] for a weekly boss.
 * Each phase lists the elemental gems available at that tier (ascending rarity within family).
 * Boss-specific materials are shown once in `drops["Boss Material"]` — not repeated per phase.
 */
function buildWeeklyPhases(
  enemy: any,
): { label: string; unlockAR: number; bossMatsCount: string; items: { itemSlug: string }[] }[] {
  const rewards: any[] = (enemy.rewardPreview ?? []).filter((r: any) => !SKIP_REWARDS.has(r.name))
  const gems = rewards.filter((r: any) => {
    const mat: any = (db.materials as any)(r.name)
    return mat?.typeText === 'Character Ascension Material'
  })

  // Build rarity → itemSlugs map across all gem families
  const byRarity = new Map<number, { itemSlug: string }[]>()
  for (const r of gems) {
    const mat: any = (db.materials as any)(r.name)
    const rarity: number = mat.rarity ?? 0
    if (!byRarity.has(rarity)) byRarity.set(rarity, [])
    byRarity.get(rarity)!.push({ itemSlug: nameToSlug(r.name) })
  }

  return WEEKLY_PHASE_TEMPLATES.map(({ label, unlockAR, bossMatsCount, gemGrades }) => ({
    label,
    unlockAR,
    bossMatsCount,
    items: gemGrades.flatMap(grade => byRarity.get(grade) ?? []),
  })).filter(phase => phase.items.length > 0)
}

/**
 * Build IDropTier[] for a mob from genshin-db enemy data.
 *
 * Boss / weekly:
 *   - Tier "Boss Material": unique boss drops (Character Level-Up Material)
 *   - One tier per gem element family (e.g. "Agnidus Agate"), items sorted Sliver→Chunk→Gemstone
 *
 * Common / elite:
 *   - Three tiers keyed by material rarity (1→Lv.1–39, 2→Lv.40–59, 3→Lv.60+)
 */
function buildMobDropTiers(
  enemy: any,
): { tier: string; minLevel?: number; maxLevel?: number; items: { itemSlug: string }[] }[] {
  const rewards: any[] = (enemy.rewardPreview ?? []).filter((r: any) => !SKIP_REWARDS.has(r.name))
  if (rewards.length === 0) return []

  const mobType = mobTypeMap(enemy.name ?? '', enemy.enemyType ?? 'NORMAL')

  if (mobType === 'boss' || mobType === 'weekly') {
    // Filter to only character materials — strips artifacts, EXP items, consumables, billets, etc.
    const valid = rewards.filter((r: any) => {
      const mat: any = (db.materials as any)(r.name)
      return mat && BOSS_RELEVANT_TYPES.has(mat.typeText)
    })
    if (valid.length === 0) return []

    const tiers: { tier: string; items: { itemSlug: string }[] }[] = []

    // Tier 1: unique boss-specific materials
    const bossMats = valid.filter(
      (r: any) => (db.materials as any)(r.name).typeText === 'Character Level-Up Material',
    )
    if (bossMats.length > 0) {
      tiers.push({ tier: 'Boss Material', items: bossMats.map((r: any) => ({ itemSlug: nameToSlug(r.name) })) })
    }

    // Remaining tiers: elemental gems grouped by family, sorted rarity ascending (Sliver→Gemstone)
    const gems = valid.filter(
      (r: any) => (db.materials as any)(r.name).typeText === 'Character Ascension Material',
    )
    const gemFamilies = new Map<string, { itemSlug: string; rarity: number }[]>()
    for (const r of gems) {
      const mat: any = (db.materials as any)(r.name)
      const family = r.name.replace(/\s+(Gemstone|Chunk|Fragment|Sliver)$/, '').trim()
      if (!gemFamilies.has(family)) gemFamilies.set(family, [])
      gemFamilies.get(family)!.push({ itemSlug: nameToSlug(r.name), rarity: mat.rarity ?? 0 })
    }
    for (const [family, items] of gemFamilies) {
      items.sort((a, b) => a.rarity - b.rarity)
      tiers.push({ tier: family, items: items.map(({ itemSlug }) => ({ itemSlug })) })
    }

    return tiers
  }

  // Common / elite — bucket by material rarity
  const byRarity: Record<number, { itemSlug: string }[]> = {}
  for (const reward of rewards) {
    const mat: any = (db.materials as any)(reward.name)
    const rarity: number | undefined = mat?.rarity
    if (!rarity || rarity < 1 || rarity > 3) continue
    if (!byRarity[rarity]) byRarity[rarity] = []
    byRarity[rarity].push({ itemSlug: nameToSlug(reward.name) })
  }

  const rarities = [1, 2, 3].filter(r => (byRarity[r]?.length ?? 0) > 0)
  if (rarities.length === 0) return []

  return rarities.map(r => ({ ...ENEMY_TIER_RANGES[r], items: byRarity[r] }))
}

// ── Phase 1: Materials / Items ─────────────────────────────────────

async function seedItems() {
  console.log('\n=== Seeding Items/Materials ===')
  const names: string[] = (db.materials as any)('names', { matchCategories: true }) ?? []

  // Only seed game-relevant types, skip fish/food/cooking/sigil/gadget etc.
  const RELEVANT_TYPES = new Set([
    'Character and Weapon Enhancement Material',
    'Character Level-Up Material',
    'Character Ascension Material',
    'Character Talent Material',
    'Weapon Ascension Material',
    'Local Specialty (Mondstadt)',
    'Local Specialty (Liyue)',
    'Local Specialty (Inazuma)',
    'Local Specialty (Sumeru)',
    'Local Specialty (Fontaine)',
    'Local Specialty (Natlan)',
    'Local Specialty (Nod-Krai)',
  ])

  let upserted = 0
  for (const name of names) {
    const mat: any = (db.materials as any)(name)
    if (!mat || !RELEVANT_TYPES.has(mat.typeText)) continue

    const slug = nameToSlug(name)
    const thumbnail = mat.images?.filename_icon
      ? enkaUrl(mat.images.filename_icon)
      : undefined

    await Item.findOneAndUpdate(
      { slug },
      {
        $setOnInsert: { slug, thumbnail },
        $set: {
          name:        mat.name,
          type:        itemTypeMap(mat.typeText),
          rarity:      mat.rarity ?? undefined,
          description: mat.description ?? undefined,
          source:      mat.sources?.join(', ') ?? undefined,
        },
      },
      { upsert: true, new: true }
    )
    upserted++
  }
  console.log(`  Upserted ${upserted} items`)
}

// ── Phase 2: Enemies / Mobs ────────────────────────────────────────

async function seedMobs() {
  console.log('\n=== Seeding Mobs/Enemies ===')
  const names: string[] = (db.enemies as any)('names', { matchCategories: true }) ?? []

  let upserted = 0
  for (const name of names) {
    const enemy: any = (db.enemies as any)(name)
    if (!enemy) continue

    const slug = nameToSlug(name)
    const thumbnail = enemy.images?.filename_icon
      ? mobIconUrl(enemy.images.filename_icon)
      : undefined

    const mobType      = mobTypeMap(enemy.name, enemy.enemyType ?? 'NORMAL')
    const drops        = buildMobDropTiers(enemy)
    const weeklyPhases = mobType === 'weekly' ? buildWeeklyPhases(enemy) : undefined

    await Mob.findOneAndUpdate(
      { slug },
      {
        $setOnInsert: { slug, thumbnail },
        $set: {
          name:         enemy.name,
          type:         mobType,
          region:       enemy.regionName ?? undefined,
          description:  enemy.description ?? undefined,
          drops:        drops.length > 0 ? drops : undefined,
          weeklyPhases: weeklyPhases && weeklyPhases.length > 0 ? weeklyPhases : undefined,
        },
      },
      { upsert: true, new: true }
    )
    upserted++
  }
  console.log(`  Upserted ${upserted} mobs`)
}

// ── Phase 3: Artifacts ─────────────────────────────────────────────

async function seedArtifacts() {
  console.log('\n=== Seeding Artifacts ===')
  const names: string[] = (db.artifacts as any)('names', { matchCategories: true }) ?? []

  let upserted = 0
  for (const name of names) {
    const art: any = (db.artifacts as any)(name)
    if (!art) continue

    const slug = nameToSlug(name)
    const thumbnail = art.images?.filename_flower
      ? enkaUrl(art.images.filename_flower)
      : undefined

    await Artifact.findOneAndUpdate(
      { slug },
      {
        $setOnInsert: { slug, thumbnail },
        $set: {
          name:       art.name,
          set2Bonus:  art.effect2Pc ?? undefined,
          set4Bonus:  art.effect4Pc ?? undefined,
        },
      },
      { upsert: true, new: true }
    )
    upserted++
  }
  console.log(`  Upserted ${upserted} artifacts`)
}

// ── Phase 4: Weapons ───────────────────────────────────────────────

const WEAPON_TYPE_MAP: Record<string, string> = {
  Sword: 'Sword', Claymore: 'Claymore', Polearm: 'Polearm', Bow: 'Bow', Catalyst: 'Catalyst',
}

// Level cap reached after each ascension phase (same for all rarities)
const WEAPON_LEVEL_CAPS = [40, 50, 60, 70, 80, 90]

// 14 breakpoints — matches the character stat table convention
const WEAPON_BREAKPOINTS: [number, number][] = [
  [1,0],[20,0],[20,1],[40,1],[40,2],[50,2],[50,3],[60,3],[60,4],[70,4],[70,5],[80,5],[80,6],[90,6],
]
const WEAPON_LEVEL_LABELS = [
  'Lv. 1','Lv. 20','Lv. 20+','Lv. 40','Lv. 40+','Lv. 50','Lv. 50+',
  'Lv. 60','Lv. 60+','Lv. 70','Lv. 70+','Lv. 80','Lv. 80+','Lv. 90',
]

function buildWeaponStatTable(w: any): { level: string; atk: string; subStat?: string }[] {
  const hasSubStat  = w.mainStatText && w.mainStatText !== 'None'
  const isPercent   = w.baseStatText?.includes('%') ?? false

  return WEAPON_BREAKPOINTS.map(([lv, asc], i) => {
    let s: any = null
    try { s = w.stats?.(lv, asc) } catch { /* weapon may lack high-asc levels */ }
    if (!s) return { level: WEAPON_LEVEL_LABELS[i], atk: '—' }

    const atk = Math.round(s.attack).toString()
    const subStat = hasSubStat
      ? isPercent
        ? (s.specialized * 100).toFixed(1) + '%'
        : Math.round(s.specialized).toString()
      : undefined

    return { level: WEAPON_LEVEL_LABELS[i], atk, ...(subStat !== undefined ? { subStat } : {}) }
  })
}

async function seedWeapons() {
  console.log('\n=== Seeding Weapons ===')
  const names: string[] = (db.weapons as any)('names', { matchCategories: true }) ?? []

  let upserted = 0
  for (const name of names) {
    const w: any = (db.weapons as any)(name)
    if (!w) continue

    const slug = nameToSlug(name)
    const thumbnail = w.images?.filename_icon
      ? enkaUrl(w.images.filename_icon)
      : undefined

    // Stats at Lv.1 and Lv.90 (max ascension)
    const baseStats: any = w.stats?.(1, 0)  ?? {}
    const maxStats:  any = w.stats?.(90, 6) ?? {}

    // Full progression table (14 breakpoints)
    const statTable = buildWeaponStatTable(w)

    // Secondary stat: use the Lv.90 value (not the base Lv.1 value)
    const hasSubStat  = w.mainStatText && w.mainStatText !== 'None'
    const isPercent   = w.baseStatText?.includes('%') ?? false
    const maxSpecialized = maxStats.specialized ?? 0
    const subStatValue = hasSubStat && maxSpecialized > 0
      ? isPercent
        ? (maxSpecialized * 100).toFixed(1) + '%'
        : Math.round(maxSpecialized).toString()
      : undefined

    // Per-phase ascension costs + aggregated totals
    const ascensionPhases: {
      phase: number; levelCap: number; mora: number
      materials: { itemSlug: string; quantity: number }[]
    }[] = []
    const ascMatsAgg: { itemSlug: string; amount: number }[] = []

    for (let phase = 1; phase <= 6; phase++) {
      const costs: any[] = w.costs?.[`ascend${phase}`] ?? []
      const mora = (costs.find((co: any) => co.name === 'Mora')?.count ?? 0) as number
      const mats = costs
        .filter((co: any) => co.name !== 'Mora')
        .map((co: any) => ({ itemSlug: nameToSlug(co.name), quantity: co.count ?? 0 }))

      // Aggregate totals
      for (const mat of mats) {
        const ex = ascMatsAgg.find(m => m.itemSlug === mat.itemSlug)
        if (ex) ex.amount += mat.quantity
        else ascMatsAgg.push({ itemSlug: mat.itemSlug, amount: mat.quantity })
      }

      if (mats.length > 0 || mora > 0) {
        ascensionPhases.push({ phase, levelCap: WEAPON_LEVEL_CAPS[phase - 1], mora, materials: mats })
      }
    }

    const passive = w.r1?.description ?? undefined

    await Weapon.findOneAndUpdate(
      { slug },
      {
        $setOnInsert: { slug, thumbnail },
        $set: {
          name:      w.name,
          type:      WEAPON_TYPE_MAP[w.weaponText] ?? w.weaponText,
          rarity:    w.rarity,
          baseAtk:   Math.round(baseStats.attack ?? w.baseAtkValue ?? 0) || undefined,
          maxAtk:    Math.round(maxStats.attack  ?? 0) || undefined,
          subStat:      hasSubStat ? w.mainStatText : undefined,
          subStatValue: subStatValue,
          passive:      passive ? `${w.effectName ?? ''}: ${passive}`.trim() : undefined,
          ascensionMaterials: ascMatsAgg,
          statTable,
          ascensionPhases,
        },
      },
      { upsert: true, new: true }
    )
    upserted++
  }
  console.log(`  Upserted ${upserted} weapons`)
}

// ── Phase 5: Characters ────────────────────────────────────────────

const ELEMENT_MAP: Record<string, string> = {
  Pyro: 'Pyro', Hydro: 'Hydro', Anemo: 'Anemo', Geo: 'Geo',
  Electro: 'Electro', Cryo: 'Cryo', Dendro: 'Dendro',
}

/**
 * Resolve genshin-db talent attribute labels+parameters into a
 * { label, values[] } table (15 entries = talent levels 1–10 + C3/C5 boosts).
 * Label format: "1-Hit DMG|{param1:F1P}"
 * Formats: F1P = (v*100).toFixed(1)%, P = round(v*100)%, F1 = v.toFixed(1), I = round(v)
 */
function resolveTalentTable(attrs: any): { label: string; values: string[] }[] {
  if (!attrs?.labels || !attrs?.parameters) return []
  return (attrs.labels as string[]).map(rawLabel => {
    const pipe = rawLabel.indexOf('|')
    if (pipe === -1) return { label: rawLabel, values: [] }
    const label    = rawLabel.substring(0, pipe)
    const template = rawLabel.substring(pipe + 1)
    const values: string[] = []
    for (let i = 0; i < 15; i++) {
      const resolved = template.replace(/\{(\w+):([^}]+)\}/g, (_: string, key: string, fmt: string) => {
        const v: number = (attrs.parameters[key] as number[])?.[i] ?? 0
        if (fmt === 'F1P') return (v * 100).toFixed(1) + '%'
        if (fmt === 'P')   return Math.round(v * 100) + '%'
        if (fmt === 'F1')  return v.toFixed(1)
        if (fmt === 'I')   return Math.round(v).toString()
        return v.toFixed(2)
      })
      values.push(resolved)
    }
    return { label, values }
  })
}

/**
 * Build a stat progression table for a character across all 14 ascension breakpoints.
 * Rows: Level header, HP, ATK, DEF, and the character's ascension stat.
 */
function buildStatTable(c: any): { label: string; values: string[] }[] {
  const BREAKPOINTS: [number, number][] = [
    [1,0],[20,0],[20,1],[40,1],[40,2],[50,2],[50,3],[60,3],[60,4],[70,4],[70,5],[80,5],[80,6],[90,6],
  ]
  const LEVEL_LABELS = ['1','20','20+','40','40+','50','50+','60','60+','70','70+','80','80+','90']

  const allStats = BREAKPOINTS.map(([lv, asc]) => {
    try { return c.stats(lv, asc) } catch { return null }
  })

  const isPercent = c.substatType !== 'FIGHT_PROP_ELEMENT_MASTERY'

  const rows: { label: string; values: string[] }[] = [
    { label: 'Level', values: LEVEL_LABELS },
    { label: 'HP',    values: allStats.map(s => s ? Math.round(s.hp).toLocaleString('en') : '—') },
    { label: 'ATK',   values: allStats.map(s => s ? Math.round(s.attack).toLocaleString('en') : '—') },
    { label: 'DEF',   values: allStats.map(s => s ? Math.round(s.defense).toLocaleString('en') : '—') },
  ]

  // Only add ascension stat row if the character has one beyond base crit/ER
  if (c.substatText) {
    rows.push({
      label:  c.substatText,
      values: allStats.map(s => {
        if (!s) return '—'
        return isPercent
          ? (s.specialized * 100).toFixed(1) + '%'
          : Math.round(s.specialized).toString()
      }),
    })
  }

  return rows
}

/**
 * Map talent slot key → Character.talents type enum.
 */
function talentType(key: string): 'Normal' | 'Skill' | 'Burst' | 'Passive' {
  if (key === 'combat1') return 'Normal'
  if (key === 'combat2') return 'Skill'
  if (key === 'combat3') return 'Burst'
  return 'Passive'
}

/** Shared helper: build ascension phase data from a character's cost object */
function buildAscensionData(c: any) {
  const ascMats: { itemSlug: string; name: string; quantity: number }[] = []
  const ascensionPhases: { phase: number; mora: number; materials: { itemSlug: string; name: string; quantity: number }[] }[] = []
  for (let phase = 1; phase <= 6; phase++) {
    const costs: any[] = c.costs?.[`ascend${phase}`] ?? []
    const mora = (costs.find((co: any) => co.name === 'Mora')?.count ?? 0) as number
    const phaseMats: { itemSlug: string; name: string; quantity: number }[] = []
    for (const cost of costs) {
      if (cost.name === 'Mora') continue
      phaseMats.push({ itemSlug: nameToSlug(cost.name), name: cost.name, quantity: cost.count ?? 0 })
      const existing = ascMats.find(m => m.name === cost.name)
      if (existing) existing.quantity += cost.count ?? 0
      else ascMats.push({ itemSlug: nameToSlug(cost.name), name: cost.name, quantity: cost.count ?? 0 })
    }
    if (phaseMats.length > 0 || mora > 0) ascensionPhases.push({ phase, mora, materials: phaseMats })
  }
  return { ascMats, ascensionPhases }
}

/** Shared helper: build talent level cost data from a talent object */
function buildTalentCosts(talentData: any) {
  const talMats: { itemSlug: string; name: string; quantity: number }[] = []
  const talentLevelCosts: { level: number; mora: number; materials: { itemSlug: string; name: string; quantity: number }[] }[] = []
  if (talentData?.costs) {
    for (let lvl = 2; lvl <= 10; lvl++) {
      const costs: any[] = talentData.costs[`lvl${lvl}`] ?? []
      const mora = (costs.find((co: any) => co.name === 'Mora')?.count ?? 0) as number
      const lvlMats: { itemSlug: string; name: string; quantity: number }[] = []
      for (const cost of costs) {
        if (!cost?.name || cost.name === 'Mora') continue
        lvlMats.push({ itemSlug: nameToSlug(cost.name), name: cost.name, quantity: cost.count ?? 0 })
        const qty = (cost.count ?? 0) * 3
        const existing = talMats.find(m => m.name === cost.name)
        if (existing) existing.quantity += qty
        else talMats.push({ itemSlug: nameToSlug(cost.name), name: cost.name, quantity: qty })
      }
      if (lvlMats.length > 0 || mora > 0) talentLevelCosts.push({ level: lvl, mora, materials: lvlMats })
    }
  }
  return { talMats, talentLevelCosts }
}

/** Shared helper: build talent array from a talent data object */
function buildTalents(talentData: any) {
  const talentImages = talentData?.images ?? {}
  const talents: { name: string; type: string; description?: string; icon?: string; table?: { label: string; values: string[] }[] }[] = []
  if (talentData) {
    for (const key of ['combat1', 'combat2', 'combat3', 'passive1', 'passive2', 'passive3']) {
      const slot: any = talentData[key]
      if (!slot?.name) continue
      const iconFile = talentImages[`filename_${key}`]
      talents.push({
        name:        slot.name,
        type:        talentType(key),
        description: slot.description ?? undefined,
        icon:        iconFile ? enkaUrl(iconFile) : undefined,
        table:       key.startsWith('combat') ? resolveTalentTable(slot.attributes) : [],
      })
    }
  }
  return talents
}

const TRAVELER_ELEMENTS = ['Anemo', 'Geo', 'Electro', 'Dendro', 'Hydro', 'Pyro'] as const

async function seedTraveler(aether: any, lumine: any) {
  const thumbnail    = aether.images?.filename_icon ? enkaUrl(aether.images.filename_icon) : undefined
  const thumbnailAlt = lumine?.images?.filename_icon ? enkaUrl(lumine.images.filename_icon) : undefined
  const splashArt    = aether.images?.portrait ?? (aether.images?.filename_gachaSplash ? enkaUrl(aether.images.filename_gachaSplash) : undefined)
  const splashArtAlt = lumine?.images?.portrait ?? (lumine?.images?.filename_gachaSplash ? enkaUrl(lumine.images.filename_gachaSplash) : undefined)

  const baseStats: any = aether.stats?.(1, 0) ?? {}
  const maxStats:  any = aether.stats?.(90, 6) ?? {}
  const statTable = buildStatTable(aether)
  const { ascMats, ascensionPhases } = buildAscensionData(aether)

  // Constellations from Aether (Traveler resonances are shared across elements in genshin-db)
  const consData: any = (db.constellations as any)('Aether')
  const constellations: { name: string; description?: string; icon?: string }[] = []
  for (let ci = 1; ci <= 6; ci++) {
    const slot = consData?.[`c${ci}`]
    const iconFile = consData?.images?.[`filename_c${ci}`]
    if (slot?.name) constellations.push({ name: slot.name, description: slot.description ?? undefined, icon: iconFile ? enkaUrl(iconFile) : undefined })
  }
  const constellationBg = consData?.images?.filename_constellation ? enkaUrl(consData.images.filename_constellation) : undefined

  // Build one variant per available element
  const variants: { element: string; talents: any[]; builds: any[]; talentMaterials: any[]; talentLevelCosts: any[] }[] = []
  for (const element of TRAVELER_ELEMENTS) {
    const talentData: any = (db.talents as any)(`Traveler (${element})`)
    if (!talentData) continue
    const talents = buildTalents(talentData)
    const { talMats, talentLevelCosts } = buildTalentCosts(talentData)
    variants.push({ element, talents, builds: [], talentMaterials: talMats, talentLevelCosts })
  }

  await Character.findOneAndUpdate(
    { slug: 'traveler' },
    {
      $setOnInsert: { slug: 'traveler', thumbnail, splashArt, thumbnailAlt, splashArtAlt },
      $set: {
        name:           'Traveler',
        element:        'Anemo',
        weaponType:     'Sword',
        rarity:         5,
        region:         aether.region ?? 'Mondstadt',
        description:    aether.description ?? undefined,
        constellation:  aether.constellation ?? undefined,
        ascensionStat:  aether.substatText ?? undefined,
        baseHp:   baseStats.hp      ? Math.round(baseStats.hp)      : undefined,
        baseAtk:  baseStats.attack  ? Math.round(baseStats.attack)  : undefined,
        baseDef:  baseStats.defense ? Math.round(baseStats.defense) : undefined,
        maxHp:    maxStats.hp       ? Math.round(maxStats.hp)       : undefined,
        maxAtk:   maxStats.attack   ? Math.round(maxStats.attack)   : undefined,
        maxDef:   maxStats.defense  ? Math.round(maxStats.defense)  : undefined,
        statTable,
        variants,
        constellations: constellations.length > 0 ? constellations : undefined,
        constellationBg,
        ascensionMaterials: ascMats,
        ascensionPhases,
        // Clear flat fields — variant-specific data lives in variants[]
        talents:          [],
        builds:           [],
        talentMaterials:  [],
        talentLevelCosts: [],
        birthday:         parseBirthday(aether.birthday),
      },
    },
    { upsert: true, new: true }
  )
  console.log(`  Traveler seeded with ${variants.length} element variants`)
}

async function seedCharacters() {
  console.log('\n=== Seeding Characters ===')
  const names: string[] = (db.characters as any)('names', { matchCategories: true }) ?? []
  const lumineData: any = (db.characters as any)('Lumine')

  let upserted = 0
  for (const name of names) {
    const c: any = (db.characters as any)(name)
    if (!c) continue

    // Lumine is merged into the Traveler document
    if (name === 'Lumine') continue

    // Aether → unified Traveler document with element variants
    if (name === 'Aether') {
      await seedTraveler(c, lumineData)
      upserted++
      continue
    }

    const slug = nameToSlug(name)
    const thumbnail = c.images?.filename_icon ? enkaUrl(c.images.filename_icon) : undefined
    const splashArt = c.images?.portrait ?? (c.images?.filename_gachaSplash ? enkaUrl(c.images.filename_gachaSplash) : undefined)

    const baseStats: any = c.stats?.(1, 0) ?? {}
    const maxStats:  any = c.stats?.(90, 6) ?? {}
    const statTable = buildStatTable(c)
    const { ascMats, ascensionPhases } = buildAscensionData(c)

    const talentData: any = (db.talents as any)(name)
    const talents = buildTalents(talentData)
    const { talMats, talentLevelCosts } = buildTalentCosts(talentData)

    const consData: any = (db.constellations as any)(name)
    const constellations: { name: string; description?: string; icon?: string }[] = []
    for (let ci = 1; ci <= 6; ci++) {
      const slot = consData?.[`c${ci}`]
      const iconFile = consData?.images?.[`filename_c${ci}`]
      if (slot?.name) constellations.push({ name: slot.name, description: slot.description ?? undefined, icon: iconFile ? enkaUrl(iconFile) : undefined })
    }
    const consBgFile = consData?.images?.filename_constellation
    const constellationBg = consBgFile ? enkaUrl(consBgFile) : undefined

    await Character.findOneAndUpdate(
      { slug },
      {
        $setOnInsert: { slug, thumbnail, splashArt },
        $set: {
          name:           c.name,
          element:        ELEMENT_MAP[c.elementText] ?? c.elementText,
          weaponType:     WEAPON_TYPE_MAP[c.weaponText] ?? c.weaponText,
          rarity:         c.rarity as 4 | 5,
          region:         c.region ?? undefined,
          description:    c.description ?? undefined,
          constellation:  c.constellation ?? undefined,
          ascensionStat:  c.substatText ?? undefined,
          baseHp:   baseStats.hp      ? Math.round(baseStats.hp)      : undefined,
          baseAtk:  baseStats.attack  ? Math.round(baseStats.attack)  : undefined,
          baseDef:  baseStats.defense ? Math.round(baseStats.defense) : undefined,
          maxHp:    maxStats.hp       ? Math.round(maxStats.hp)       : undefined,
          maxAtk:   maxStats.attack   ? Math.round(maxStats.attack)   : undefined,
          maxDef:   maxStats.defense  ? Math.round(maxStats.defense)  : undefined,
          statTable,
          talents,
          constellations: constellations.length > 0 ? constellations : undefined,
          constellationBg,
          ascensionMaterials: ascMats,
          talentMaterials:    talMats,
          ascensionPhases,
          talentLevelCosts,
          birthday:       parseBirthday(c.birthday),
        },
      },
      { upsert: true, new: true }
    )
    upserted++
  }
  console.log(`  Upserted ${upserted} characters`)
}

// ── Phase 5b: Mora (currency item) ────────────────────────────────

async function seedMora() {
  console.log('\n=== Seeding Mora ===')
  await Item.findOneAndUpdate(
    { slug: 'mora' },
    {
      $setOnInsert: { slug: 'mora' },
      $set: {
        name:        'Mora',
        type:        'currency',
        rarity:      1,
        thumbnail:   enkaUrl('UI_ItemIcon_202'),
        description: 'The universal currency of Teyvat. Used for ascending characters, leveling talents, crafting, and forging.',
        source:      'Defeating enemies, opening chests, completing quests and domains.',
      },
    },
    { upsert: true, new: true }
  )
  console.log('  Upserted Mora')
}

// ── Phase 6: Domains ───────────────────────────────────────────────

async function seedDomains() {
  console.log('\n=== Seeding Domains ===')
  const dnames: string[] = (db.domains as any)('names', { matchCategories: true }) ?? []

  // Group all 252 variants by entranceName (34 unique entrances)
  const byEntrance = new Map<string, any[]>()
  for (const dn of dnames) {
    const d: any = (db.domains as any)(dn)
    if (!d) continue
    const key = d.entranceName as string
    if (!byEntrance.has(key)) byEntrance.set(key, [])
    byEntrance.get(key)!.push(d)
  }

  // Phase label: I, II, III, IV, V
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

  // We need artifact slugs to map names → slugs
  const artifactDocs = await Artifact.find({}).select('slug name').lean()
  const artifactByName = new Map(artifactDocs.map(a => [a.name.toLowerCase(), a.slug]))

  // We need item slugs to map names → slugs
  const itemDocs = await Item.find({}).select('slug name').lean()
  const itemByName = new Map(itemDocs.map(i => [i.name.toLowerCase(), i.slug]))

  let upserted = 0
  for (const [entranceName, variants] of byEntrance) {
    // Sort phases by unlockRank ascending
    variants.sort((a: any, b: any) => a.unlockRank - b.unlockRank)

    const slug = nameToSlug(entranceName)
    const sample = variants[0]

    // Determine domain category from first variant
    const types = domainTypeMap(sample.domainType)

    const skipNames = new Set(['Adventure EXP', 'Mora', 'Companionship EXP', 'Primogem'])

    function resolveDrops(rewards: any[]): { itemSlug: string }[] {
      const drops: { itemSlug: string }[] = []
      for (const reward of rewards) {
        if (skipNames.has(reward.name)) continue
        const artSlug = artifactByName.get(reward.name.toLowerCase())
        const iSlug = itemByName.get(reward.name.toLowerCase())
        if (artSlug) drops.push({ itemSlug: artSlug })
        else if (iSlug) drops.push({ itemSlug: iSlug })
        else drops.push({ itemSlug: nameToSlug(reward.name) })
      }
      const seen = new Set<string>()
      return drops.filter(d => { if (seen.has(d.itemSlug)) return false; seen.add(d.itemSlug); return true })
    }

    // Build per-phase unlockLevels
    const unlockLevels = variants.map((v: any, i: number) => ({
      levelName:      ROMAN[i] ?? `${i + 1}`,
      requiredAR:     v.unlockRank ?? 0,
      recommendLevel: v.recommendedLevel ?? 0,
      drops:          resolveDrops(v.rewardPreview ?? []),
    }))

    // Build weeklyGroups for rotating domains (talent / weapon ascension)
    let weeklyGroups: { group: 0|1|2; label: string; drops: { itemSlug: string }[] }[] = []
    if (types.includes('talent') || types.includes('weapon_ascension')) {
      const groupMap = new Map<0|1|2, { drops: Set<string>; label: string }>()
      for (const v of variants) {
        const days: string[] = v.daysOfWeek ?? []
        let group: 0|1|2 | null = null
        if (days.includes('Monday') || days.includes('Thursday')) group = 0
        else if (days.includes('Tuesday') || days.includes('Friday')) group = 1
        else if (days.includes('Wednesday') || days.includes('Saturday')) group = 2
        if (group === null) continue
        if (!groupMap.has(group)) groupMap.set(group, { drops: new Set(), label: '' })
        const entry = groupMap.get(group)!
        for (const reward of v.rewardPreview ?? []) {
          if (skipNames.has(reward.name)) continue
          const artSlug = artifactByName.get(reward.name.toLowerCase())
          const iSlug = itemByName.get(reward.name.toLowerCase())
          const resolvedSlug = artSlug ?? iSlug ?? nameToSlug(reward.name)
          entry.drops.add(resolvedSlug)
          if (!entry.label && reward.name.startsWith('Philosophies of '))
            entry.label = reward.name.replace('Philosophies of ', '')
          if (!entry.label && reward.name.startsWith('Narukami\'s '))
            entry.label = reward.name
        }
      }
      weeklyGroups = [...groupMap.entries()]
        .sort(([a], [b]) => a - b)
        .map(([group, { drops, label }]) => ({
          group,
          label,
          drops: [...drops].map(itemSlug => ({ itemSlug })),
        }))
    }

    await Domain.findOneAndUpdate(
      { slug },
      {
        $setOnInsert: { slug },
        $set: {
          name:         entranceName,
          region:       sample.regionName ?? undefined,
          description:  sample.description ?? undefined,
          types,
          unlockLevels,
          weeklyGroups,
        },
      },
      { upsert: true, new: true }
    )
    upserted++
  }
  console.log(`  Upserted ${upserted} domains`)
}

// ── Phase 7: Craft Recipes ─────────────────────────────────────────

async function seedCraftRecipes() {
  console.log('\n=== Seeding Craft Recipes ===')
  const cnames: string[] = (db.crafts as any)('names', { matchCategories: true }) ?? []

  // Build item name→slug map
  const itemDocs = await Item.find({}).select('slug name').lean()
  const itemByName = new Map(itemDocs.map(i => [i.name.toLowerCase(), i.slug]))

  let updated = 0
  let skipped = 0
  for (const cname of cnames) {
    const craft: any = (db.crafts as any)(cname)
    if (!craft) continue

    const targetSlug = nameToSlug(cname)
    const targetItem = await Item.findOne({ slug: targetSlug })
    if (!targetItem) { skipped++; continue }

    const inputs = (craft.recipe ?? [])
      .filter((r: any) => r.name !== 'Mora')
      .map((r: any) => ({
        itemSlug: itemByName.get(r.name.toLowerCase()) ?? nameToSlug(r.name),
        quantity: r.count ?? 1,
      }))

    // Determine station from filterText
    const filterText: string = (craft.filterText ?? '').toLowerCase()
    let station: string = 'crafting_bench'
    if (filterText.includes('forging') || filterText.includes('weapon')) station = 'forge'

    const recipe = {
      station,
      inputs,
      moraCost:       craft.moraCost ?? undefined,
      outputQuantity: craft.resultCount ?? 1,
    }

    // Only add if not already present (avoid duplicates on re-seed)
    const existing = targetItem.craftRecipes?.find(
      (r: any) => r.station === station && r.inputs?.length === inputs.length
    )
    if (!existing) {
      await Item.findOneAndUpdate(
        { slug: targetSlug },
        { $push: { craftRecipes: recipe } }
      )
      updated++
    }
  }
  console.log(`  Updated ${updated} items with craft recipes (skipped ${skipped} not in DB)`)
}

// ── Phase 8: Mob drop cross-references ────────────────────────────

async function seedMobDrops() {
  console.log('\n=== Seeding Mob Drop Cross-References ===')
  const enemyNames: string[] = (db.enemies as any)('names', { matchCategories: true }) ?? []
  const itemDocs = await Item.find({}).select('slug name').lean()
  const itemByName = new Map(itemDocs.map(i => [i.name.toLowerCase(), i.slug]))

  let updated = 0
  for (const name of enemyNames) {
    const enemy: any = (db.enemies as any)(name)
    if (!enemy?.rewardPreview?.length) continue

    const mobSlug = nameToSlug(name)
    const skipNames = new Set(['Adventure EXP', 'Mora', 'Companionship EXP', 'Primogem'])

    for (const reward of enemy.rewardPreview) {
      if (skipNames.has(reward.name)) continue
      const iSlug = itemByName.get(reward.name.toLowerCase())
      if (!iSlug) continue

      // Add mob reference to item.droppedBy if not already there
      const item = await Item.findOne({ slug: iSlug })
      if (!item) continue

      const alreadyLinked = item.droppedBy?.some((d: any) => d.mobSlug === mobSlug)
      if (!alreadyLinked) {
        await Item.findOneAndUpdate(
          { slug: iSlug },
          { $push: { droppedBy: { mobSlug, dropRate: '' } } }
        )
        updated++
      }
    }
  }
  console.log(`  Created ${updated} mob→item drop links`)
}

// ── Phase 9: Item → Domain cross-references ────────────────────────

async function seedItemDomainLinks() {
  console.log('\n=== Seeding Item↔Domain Cross-References ===')
  const allDomains = await Domain.find({}).lean()

  let updated = 0
  for (const domain of allDomains) {
    const domainSlug = domain.slug
    for (const phase of domain.unlockLevels ?? []) {
      for (const drop of (phase as any).drops ?? []) {
        const itemSlug = drop.itemSlug
        const item = await Item.findOne({ slug: itemSlug })
        if (!item) continue

        const alreadyLinked = item.domainSlugs?.includes(domainSlug)
        if (!alreadyLinked) {
          await Item.findOneAndUpdate(
            { slug: itemSlug },
            { $addToSet: { domainSlugs: domainSlug } }
          )
          updated++
        }
      }
    }
  }
  console.log(`  Created ${updated} item↔domain links`)
}

// ── Phase 10: Curated Builds ──────────────────────────────────────
// Artifact arrays: 1 entry = 4pc set · 2 entries = 2+2 combo (2pc each)
// Weapons are ordered best → budget-friendly

const BUILDS_DATA: Record<string, {
  name: string; priority: number; artifacts: string[]; weapons: string[]
  mainStats: { sands: string; goblet: string; circlet: string }
  substats: string[]; notes?: string
  talentPriority?: string[]
  talentLevels?: { normal?: number; skill?: number; burst?: number }
  teamComp?: { role: string; options: string[]; notes?: string }[]
}[]> = {

  // ── Bennett ──────────────────────────────────────────────────────
  bennett: [{
    name: 'Burst Support',
    priority: 1,
    artifacts: ['Noblesse Oblige'],
    weapons: ['Aquila Favonia', 'Fleuve Cendre Ferryman', 'Favonius Sword', 'Sapwood Blade'],
    mainStats: { sands: 'HP%', goblet: 'HP%', circlet: 'Healing Bonus%' },
    substats: ['HP%', 'HP flat', 'Energy Recharge%', 'CRIT Rate%'],
    notes: 'Stack HP for stronger heals and burst ATK bonus. Keep ER ≥180–200% for reliable uptime. Avoid ATK% substats—higher ATK inflates the party buff calculation.',
    talentPriority: ['Burst', 'Skill', 'Normal'],
    talentLevels: { normal: 1, skill: 9, burst: 13 },
    teamComp: [
      { role: 'Main DPS', options: ['Hu Tao', 'Xiangling', 'Diluc', 'Yoimiya'], notes: 'Pyro synergy preferred' },
      { role: 'Sub-DPS', options: ['Xiangling', 'Fischl', 'Xingqiu'] },
      { role: 'Support', options: ['Kazuha', 'Sucrose', 'Zhongli'] },
    ],
  }],

  // ── Xiangling ────────────────────────────────────────────────────
  xiangling: [{
    name: 'Off-field Pyro DPS',
    priority: 1,
    artifacts: ['Emblem of Severed Fate'],
    weapons: ['The Catch', 'Staff of Homa', 'Deathmatch', 'Kitain Cross Spear', 'White Tassel'],
    mainStats: { sands: 'Energy Recharge%', goblet: 'Pyro DMG Bonus%', circlet: 'CRIT Rate%' },
    substats: ['CRIT Rate%', 'CRIT DMG%', 'Energy Recharge%', 'ATK%'],
    notes: 'Needs ≥200% ER due to expensive burst (80 cost). The Catch is F2P best-in-slot. Pair with Bennett and a Hydro unit for Vaporize.',
    talentPriority: ['Burst', 'Skill', 'Normal'],
    talentLevels: { normal: 1, skill: 9, burst: 13 },
    teamComp: [
      { role: 'Buffer', options: ['Bennett'], notes: 'Required for full uptime ATK buff' },
      { role: 'Hydro Applicator', options: ['Xingqiu', 'Yelan'], notes: 'Vaporize enabler' },
      { role: 'Flex / Anemo', options: ['Kazuha', 'Sucrose', 'Zhongli'] },
    ],
  }],

  // ── Kaedehara Kazuha ─────────────────────────────────────────────
  'kaedehara-kazuha': [{
    name: 'EM Swirl Support',
    priority: 1,
    artifacts: ['Viridescent Venerer'],
    weapons: ['Freedom-Sworn', 'Xiphos\'s Moonlight', 'Iron Sting', 'Favonius Sword', 'Sacrificial Sword'],
    mainStats: { sands: 'Elemental Mastery', goblet: 'Elemental Mastery', circlet: 'Elemental Mastery' },
    substats: ['Elemental Mastery', 'Energy Recharge%', 'CRIT Rate%', 'ATK%'],
    notes: 'Full EM build maximises Swirl DMG and passive team buff (+0.04% Elemental DMG per 1 EM). 4pc VV shreds enemy elemental RES by 40%.',
    talentPriority: ['Skill', 'Burst', 'Normal'],
    talentLevels: { normal: 1, skill: 9, burst: 9 },
    teamComp: [
      { role: 'Main DPS', options: ['Hu Tao', 'Yoimiya', 'Ayaka', 'Raiden Shogun'] },
      { role: 'Sub-DPS', options: ['Xiangling', 'Fischl', 'Xingqiu', 'Yelan'] },
      { role: 'Healer', options: ['Bennett', 'Kokomi', 'Furina'] },
    ],
  }],

  // ── Xingqiu ──────────────────────────────────────────────────────
  xingqiu: [{
    name: 'Hydro Off-field DPS',
    priority: 1,
    artifacts: ['Emblem of Severed Fate'],
    weapons: ['Sacrificial Sword', 'Favonius Sword', 'Skyward Blade', 'Primordial Jade Cutter'],
    mainStats: { sands: 'ATK%', goblet: 'Hydro DMG Bonus%', circlet: 'CRIT Rate%' },
    substats: ['CRIT Rate%', 'CRIT DMG%', 'ATK%', 'Energy Recharge%'],
    notes: 'Sacrificial Sword is recommended for its burst reset. Needs ≥160% ER. Enables Vaporize/Freeze comps with nearly 100% uptime.',
    talentPriority: ['Burst', 'Skill', 'Normal'],
    talentLevels: { normal: 1, skill: 9, burst: 13 },
    teamComp: [
      { role: 'Main DPS', options: ['Hu Tao', 'Xiangling', 'Yoimiya', 'Diluc'] },
      { role: 'Buffer', options: ['Bennett', 'Kazuha'] },
      { role: 'Flex', options: ['Fischl', 'Beidou', 'Zhongli'] },
    ],
  }],

  // ── Fischl ───────────────────────────────────────────────────────
  fischl: [{
    name: 'Electro Off-field DPS',
    priority: 1,
    artifacts: ['Golden Troupe'],
    weapons: ['The Stringless', 'Polar Star', 'Thundering Pulse', 'Alley Hunter', 'Favonius Warbow'],
    mainStats: { sands: 'ATK%', goblet: 'Electro DMG Bonus%', circlet: 'CRIT Rate%' },
    substats: ['CRIT Rate%', 'CRIT DMG%', 'ATK%', 'Energy Recharge%'],
    notes: 'Golden Troupe gives +70% Skill DMG — since most of Fischl\'s off-field damage comes from Oz (Skill), this set is best in slot. Keep her on field briefly after casting Skill to let her passive snapshot.',
    talentPriority: ['Skill', 'Burst', 'Normal'],
    talentLevels: { normal: 1, skill: 13, burst: 9 },
    teamComp: [
      { role: 'Main DPS', options: ['Raiden Shogun', 'Neuvillette', 'Keqing'] },
      { role: 'Hydro / Support', options: ['Xingqiu', 'Yelan', 'Kokomi'] },
      { role: 'Flex / Buffer', options: ['Kazuha', 'Sucrose', 'Bennett'] },
    ],
  }],

  // ── Sucrose ──────────────────────────────────────────────────────
  sucrose: [{
    name: 'EM Swirl Support',
    priority: 1,
    artifacts: ['Viridescent Venerer'],
    weapons: ['Thrilling Tales of Dragon Slayers', 'Sacrificial Fragments', 'Mappa Mare'],
    mainStats: { sands: 'Elemental Mastery', goblet: 'Elemental Mastery', circlet: 'Elemental Mastery' },
    substats: ['Elemental Mastery', 'Energy Recharge%', 'HP%', 'DEF%'],
    notes: 'Full EM build transfers extra EM to the party via her passive. Thrilling Tales gives a massive ATK buff to the next character on switch. 4pc VV is mandatory for elemental RES shred.',
    talentPriority: ['Skill', 'Burst', 'Normal'],
    talentLevels: { normal: 1, skill: 9, burst: 9 },
    teamComp: [
      { role: 'Main DPS', options: ['Xiangling', 'Fischl', 'Diluc'] },
      { role: 'Sub-DPS', options: ['Xingqiu', 'Beidou', 'Fischl'] },
      { role: 'Healer', options: ['Bennett', 'Diona'] },
    ],
  }],

  // ── Zhongli ──────────────────────────────────────────────────────
  zhongli: [{
    name: 'Shield Support',
    priority: 1,
    artifacts: ['Tenacity of the Millelith'],
    weapons: ['Vortex Vanquisher', 'Staff of Homa', 'Black Tassel'],
    mainStats: { sands: 'HP%', goblet: 'HP%', circlet: 'HP%' },
    substats: ['HP%', 'HP flat', 'Energy Recharge%', 'DEF%'],
    notes: 'Full HP build gives unbreakable shields and maximises Tenacity buff (+20% ATK for team). Black Tassel is a great budget weapon. Jade Shield grants 20% universal RES shred.',
    talentPriority: ['Skill', 'Burst', 'Normal'],
    talentLevels: { normal: 1, skill: 9, burst: 9 },
    teamComp: [
      { role: 'Main DPS', options: ['Hu Tao', 'Itto', 'Eula', 'Neuvillette'] },
      { role: 'Sub-DPS', options: ['Fischl', 'Xingqiu', 'Yelan'] },
      { role: 'Buffer', options: ['Bennett', 'Kazuha'] },
    ],
  }],

  // ── Hu Tao ───────────────────────────────────────────────────────
  'hu-tao': [
    {
      name: 'Vaporize DPS',
      priority: 1,
      artifacts: ['Crimson Witch of Flames'],
      weapons: ['Staff of Homa', 'Deathmatch', 'Dragon\'s Bane', 'White Tassel'],
      mainStats: { sands: 'HP%', goblet: 'Pyro DMG Bonus%', circlet: 'CRIT DMG%' },
      substats: ['CRIT DMG%', 'CRIT Rate%', 'HP%', 'Energy Recharge%'],
      notes: 'HP% main stats scale the passive ATK bonus from Hu Tao\'s Skill. Target ≥50% CRIT Rate via substats (circlet takes CRIT DMG since Pyro goblet + Homa + HP substats cover Rate). Pair with Xingqiu or Yelan for Vaporize.',
      talentPriority: ['Skill', 'Burst', 'Normal'],
      talentLevels: { normal: 9, skill: 13, burst: 9 },
      teamComp: [
        { role: 'Hydro Enabler', options: ['Xingqiu', 'Yelan'], notes: 'Enables Vaporize' },
        { role: 'Anemo Support', options: ['Kazuha', 'Sucrose'], notes: 'VV shred + EM' },
        { role: 'Flex', options: ['Zhongli', 'Albedo', 'Fischl'] },
      ],
    },
    {
      name: 'Vaporize DPS (2+2)',
      priority: 2,
      artifacts: ['Crimson Witch of Flames', 'Shimenawa\'s Reminiscence'],
      weapons: ['Staff of Homa', 'Deathmatch', 'White Tassel'],
      mainStats: { sands: 'HP%', goblet: 'Pyro DMG Bonus%', circlet: 'CRIT DMG%' },
      substats: ['CRIT DMG%', 'CRIT Rate%', 'HP%', 'ATK%'],
      notes: '2pc CW + 2pc Shimenawa offers a strong alternative while farming — the 15% Pyro DMG from each 2pc bonus stacks cleanly. Run until a good 4pc CW is built.',
      talentPriority: ['Skill', 'Burst', 'Normal'],
      talentLevels: { normal: 9, skill: 13, burst: 9 },
      teamComp: [
        { role: 'Hydro Enabler', options: ['Xingqiu', 'Yelan'] },
        { role: 'Anemo Support', options: ['Kazuha', 'Sucrose'] },
        { role: 'Flex', options: ['Zhongli', 'Bennett'] },
      ],
    },
  ],

  // ── Raiden Shogun ────────────────────────────────────────────────
  'raiden-shogun': [
    {
      name: 'Hypercarry DPS',
      priority: 1,
      artifacts: ['Emblem of Severed Fate'],
      weapons: ['Engulfing Lightning', 'Staff of the Scarlet Sands', 'The Catch', 'Skyward Spine'],
      mainStats: { sands: 'Energy Recharge%', goblet: 'Electro DMG Bonus%', circlet: 'CRIT DMG%' },
      substats: ['CRIT DMG%', 'CRIT Rate%', 'Energy Recharge%', 'ATK%'],
      notes: 'Aim for ≥250% ER total for maximum Burst DMG bonus from her passive. Emblem\'s 4pc converts excess ER into Burst DMG. Engulfing Lightning lets you build ATK% while meeting ER threshold.',
      talentPriority: ['Burst', 'Skill', 'Normal'],
      talentLevels: { normal: 1, skill: 9, burst: 13 },
      teamComp: [
        { role: 'Main Buffer', options: ['Bennett'] },
        { role: 'Sub-DPS', options: ['Xiangling', 'Fischl', 'Sara'] },
        { role: 'Support', options: ['Kazuha', 'Sara', 'Zhongli'] },
      ],
    },
    {
      name: 'Support / Battery',
      priority: 2,
      artifacts: ['Emblem of Severed Fate', 'Noblesse Oblige'],
      weapons: ['The Catch', 'Favonius Lance', 'Skyward Spine'],
      mainStats: { sands: 'Energy Recharge%', goblet: 'Energy Recharge%', circlet: 'Energy Recharge%' },
      substats: ['Energy Recharge%', 'ATK%', 'CRIT Rate%', 'HP%'],
      notes: 'Pure support role — maximise ER to funnel Energy to teammates and keep her Skill passive active. 2pc Emblem + 2pc Noblesse is a strong alternative while farming.',
      talentPriority: ['Burst', 'Skill', 'Normal'],
      talentLevels: { normal: 1, skill: 9, burst: 9 },
    },
  ],

  // ── Ganyu ────────────────────────────────────────────────────────
  ganyu: [
    {
      name: 'Melt DPS',
      priority: 1,
      artifacts: ['Wanderer\'s Troupe'],
      weapons: ['Polar Star', 'Amos\' Bow', 'Aqua Simulacra', 'Prototype Crescent'],
      mainStats: { sands: 'ATK%', goblet: 'Cryo DMG Bonus%', circlet: 'CRIT DMG%' },
      substats: ['CRIT DMG%', 'CRIT Rate%', 'ATK%', 'Elemental Mastery'],
      notes: 'Bloom/Melt with Bennett + Xiangling or Kazuha enables massive Melt multipliers. Ganyu applies Cryo with her Charged Attacks for her Skill icicle drops. Prioritize Cryo DMG goblet.',
      talentPriority: ['Normal', 'Burst', 'Skill'],
      talentLevels: { normal: 13, skill: 9, burst: 9 },
      teamComp: [
        { role: 'Pyro Enabler', options: ['Bennett', 'Xiangling'], notes: 'Melt trigger' },
        { role: 'Sub-DPS', options: ['Fischl', 'Xingqiu'] },
        { role: 'Support', options: ['Kazuha', 'Zhongli', 'Venti'] },
      ],
    },
    {
      name: 'Freeze DPS',
      priority: 2,
      artifacts: ['Blizzard Strayer'],
      weapons: ['Polar Star', 'Amos\' Bow', 'Aqua Simulacra', 'Prototype Crescent'],
      mainStats: { sands: 'ATK%', goblet: 'Cryo DMG Bonus%', circlet: 'CRIT Rate%' },
      substats: ['CRIT Rate%', 'CRIT DMG%', 'ATK%', 'Energy Recharge%'],
      notes: '4pc Blizzard Strayer gives +40% CRIT Rate vs frozen enemies, letting you stack CRIT DMG freely. Pair with Mona or Kokomi + Kazuha for perma-freeze.',
      talentPriority: ['Normal', 'Burst', 'Skill'],
      talentLevels: { normal: 13, skill: 9, burst: 9 },
      teamComp: [
        { role: 'Hydro Enabler', options: ['Mona', 'Kokomi', 'Xingqiu'], notes: 'Freeze enabler' },
        { role: 'Cryo Support', options: ['Shenhe', 'Diona'] },
        { role: 'Anemo', options: ['Kazuha', 'Venti'] },
      ],
    },
  ],

  // ── Kamisato Ayaka ───────────────────────────────────────────────
  'kamisato-ayaka': [{
    name: 'Freeze DPS',
    priority: 1,
    artifacts: ['Blizzard Strayer'],
    weapons: ['Mistsplitter Reforged', 'Haran Geppaku Futsu', 'Primordial Jade Cutter', 'Amenoma Kageuchi', 'Blackcliff Longsword'],
    mainStats: { sands: 'ATK%', goblet: 'Cryo DMG Bonus%', circlet: 'CRIT DMG%' },
    substats: ['CRIT DMG%', 'CRIT Rate%', 'ATK%', 'Energy Recharge%'],
    notes: '4pc Blizzard Strayer: +80% CRIT Rate vs frozen enemies (40% base + 40% Cryo aura). With this bonus you can dump CRIT Rate on the circlet and go full CRIT DMG. Use Kokomi or Mona as Hydro enabler.',
    talentPriority: ['Normal', 'Burst', 'Skill'],
    talentLevels: { normal: 13, skill: 9, burst: 9 },
    teamComp: [
      { role: 'Hydro Enabler', options: ['Kokomi', 'Mona', 'Xingqiu'] },
      { role: 'Cryo Support', options: ['Shenhe', 'Diona', 'Layla'] },
      { role: 'Anemo', options: ['Kazuha', 'Venti'] },
    ],
  }],

  // ── Sangonomiya Kokomi ───────────────────────────────────────────
  'sangonomiya-kokomi': [{
    name: 'Hydro Healer / Driver',
    priority: 1,
    artifacts: ['Ocean-Hued Clam'],
    weapons: ['Everlasting Moonglow', 'Thrilling Tales of Dragon Slayers', 'Prototype Amber'],
    mainStats: { sands: 'HP%', goblet: 'Hydro DMG Bonus%', circlet: 'Healing Bonus%' },
    substats: ['HP%', 'HP flat', 'Energy Recharge%', 'ATK%'],
    notes: 'Ocean-Hued Clam converts healing overflow into Physical DMG bubbles — extremely strong with Kokomi\'s constant jellyfish healing. Healing Bonus% on circlet outperforms HP% in most cases for total healing output.',
    talentPriority: ['Skill', 'Burst', 'Normal'],
    talentLevels: { normal: 9, skill: 13, burst: 9 },
    teamComp: [
      { role: 'Main DPS / Flex', options: ['Raiden Shogun', 'Fischl', 'Beidou'] },
      { role: 'Sub-DPS', options: ['Fischl', 'Yelan', 'Xingqiu'] },
      { role: 'Support', options: ['Kazuha', 'Sucrose'] },
    ],
  }],

  // ── Nahida ───────────────────────────────────────────────────────
  nahida: [
    {
      name: 'On-field Spread DPS',
      priority: 1,
      artifacts: ['Deepwood Memories'],
      weapons: ['A Thousand Floating Dreams', 'Sacrificial Fragments', 'Wandering Evenstar', 'Mappa Mare'],
      mainStats: { sands: 'Elemental Mastery', goblet: 'Elemental Mastery', circlet: 'Elemental Mastery' },
      substats: ['Elemental Mastery', 'CRIT Rate%', 'CRIT DMG%', 'Energy Recharge%'],
      notes: 'Full EM build for maximum Spread/Bloom reaction damage. 4pc Deepwood shreds Dendro RES. Her passive buffs all party members with EM based on her own EM total.',
      talentPriority: ['Skill', 'Normal', 'Burst'],
      talentLevels: { normal: 1, skill: 13, burst: 9 },
      teamComp: [
        { role: 'Hydro', options: ['Yelan', 'Xingqiu', 'Kokomi'] },
        { role: 'Electro', options: ['Raiden Shogun', 'Fischl', 'Yae Miko'] },
        { role: 'Flex', options: ['Kazuha', 'Zhongli', 'Baizhu'] },
      ],
    },
    {
      name: 'Off-field Dendro Support',
      priority: 2,
      artifacts: ['Gilded Dreams', 'Deepwood Memories'],
      weapons: ['A Thousand Floating Dreams', 'Sacrificial Fragments', 'Mappa Mare'],
      mainStats: { sands: 'Elemental Mastery', goblet: 'Elemental Mastery', circlet: 'Elemental Mastery' },
      substats: ['Elemental Mastery', 'Energy Recharge%', 'HP%'],
      notes: '2+2 Gilded Dreams + Deepwood is an efficient alternative while farming. Good for off-field seed planting when another Dendro unit handles Deepwood debuff.',
      talentPriority: ['Skill', 'Burst', 'Normal'],
      talentLevels: { normal: 1, skill: 9, burst: 9 },
    },
  ],

  // ── Neuvillette ──────────────────────────────────────────────────
  neuvillette: [{
    name: 'Hydro DPS',
    priority: 1,
    artifacts: ['Marechaussee Hunter'],
    weapons: ['Tome of the Eternal Flow', 'Cashflow Supervision', 'Prototype Amber', 'Sacrificial Jade'],
    mainStats: { sands: 'HP%', goblet: 'Hydro DMG Bonus%', circlet: 'CRIT Rate%' },
    substats: ['CRIT Rate%', 'CRIT DMG%', 'HP%', 'Energy Recharge%'],
    notes: 'Marechaussee Hunter stacks CRIT Rate when HP changes — Neuvillette\'s kit naturally triggers this repeatedly. 4pc grants effectively near-cap CRIT Rate passively. Pair with Furina for maximum damage (HP fluctuation enables her signature mechanic).',
    talentPriority: ['Normal', 'Skill', 'Burst'],
    talentLevels: { normal: 13, skill: 9, burst: 9 },
    teamComp: [
      { role: 'Hydro Support', options: ['Furina'], notes: 'Near-mandatory — buffs Neuvillette enormously' },
      { role: 'Sub-DPS / Electro', options: ['Fischl', 'Kazuha', 'Baizhu'] },
      { role: 'Healer', options: ['Baizhu', 'Jean', 'Charlotte'] },
    ],
  }],

  // ── Yelan ────────────────────────────────────────────────────────
  yelan: [{
    name: 'Hydro Off-field DPS',
    priority: 1,
    artifacts: ['Emblem of Severed Fate'],
    weapons: ['Aqua Simulacra', 'Elegy for the End', 'Favonius Warbow', 'Sacrificial Bow'],
    mainStats: { sands: 'HP%', goblet: 'Hydro DMG Bonus%', circlet: 'CRIT Rate%' },
    substats: ['CRIT Rate%', 'CRIT DMG%', 'HP%', 'Energy Recharge%'],
    notes: 'HP scales her Skill and Burst damage. Needs ≥160% ER. Provides passive team DMG% buff that grows the longer she stays in Burst state — strong in single-target comps.',
    talentPriority: ['Burst', 'Skill', 'Normal'],
    talentLevels: { normal: 1, skill: 9, burst: 13 },
    teamComp: [
      { role: 'Main DPS', options: ['Hu Tao', 'Yoimiya', 'Neuvillette', 'Arlecchino'] },
      { role: 'Sub-DPS', options: ['Fischl', 'Xingqiu', 'Kazuha'] },
      { role: 'Flex / Healer', options: ['Zhongli', 'Bennett', 'Furina'] },
    ],
  }],

  // ── Furina ───────────────────────────────────────────────────────
  furina: [{
    name: 'HP-Fluctuation Support',
    priority: 1,
    artifacts: ['Golden Troupe'],
    weapons: ['Splendor of Tranquil Waters', 'Fleuve Cendre Ferryman', 'Favonius Sword'],
    mainStats: { sands: 'HP%', goblet: 'HP%', circlet: 'CRIT Rate%' },
    substats: ['HP%', 'CRIT Rate%', 'CRIT DMG%', 'Energy Recharge%'],
    notes: 'HP is her primary scaling stat for Salon Members damage and Fanfare generation. 4pc Golden Troupe gives +70% Skill DMG which covers her Salon Members. Pair with a dedicated healer to keep party HP fluctuating for Fanfare stacks.',
    talentPriority: ['Skill', 'Burst', 'Normal'],
    talentLevels: { normal: 1, skill: 13, burst: 9 },
    teamComp: [
      { role: 'Main DPS', options: ['Neuvillette', 'Wriothesley', 'Arlecchino'] },
      { role: 'Healer (mandatory)', options: ['Baizhu', 'Jean', 'Kokomi', 'Charlotte'], notes: 'Healer needed to keep party alive' },
      { role: 'Sub-DPS', options: ['Yelan', 'Kazuha', 'Fischl'] },
    ],
  }],

  // ── Arlecchino ───────────────────────────────────────────────────
  arlecchino: [
    {
      name: 'Pyro DPS',
      priority: 1,
      artifacts: ['Marechaussee Hunter'],
      weapons: ['Crimson Moon\'s Semblance', 'Deathmatch', 'Staff of Homa', 'White Tassel'],
      mainStats: { sands: 'ATK%', goblet: 'Pyro DMG Bonus%', circlet: 'CRIT DMG%' },
      substats: ['CRIT DMG%', 'CRIT Rate%', 'ATK%', 'Energy Recharge%'],
      notes: 'Marechaussee stacks CRIT Rate on HP change — Arlecchino\'s Bond of Life creates natural fluctuations. She does not want Bennett (his buff removes Bond of Life). Prefer flat EM supports for reactions.',
      talentPriority: ['Normal', 'Skill', 'Burst'],
      talentLevels: { normal: 13, skill: 9, burst: 9 },
      teamComp: [
        { role: 'Hydro Enabler', options: ['Xingqiu', 'Yelan', 'Furina'] },
        { role: 'Anemo Support', options: ['Kazuha', 'Sucrose'] },
        { role: 'Flex', options: ['Fischl', 'Zhongli', 'Freminet'] },
      ],
    },
    {
      name: 'Pyro DPS (2+2 alt)',
      priority: 2,
      artifacts: ['Crimson Witch of Flames', 'Marechaussee Hunter'],
      weapons: ['Crimson Moon\'s Semblance', 'Deathmatch', 'Staff of Homa'],
      mainStats: { sands: 'ATK%', goblet: 'Pyro DMG Bonus%', circlet: 'CRIT DMG%' },
      substats: ['CRIT DMG%', 'CRIT Rate%', 'ATK%'],
      notes: '2pc Crimson Witch + 2pc Marechaussee is a solid farming alternative with 15% Pyro DMG + increased CRIT Rate on HP change.',
      talentPriority: ['Normal', 'Skill', 'Burst'],
      talentLevels: { normal: 13, skill: 9, burst: 9 },
    },
  ],

  // ── Wriothesley ──────────────────────────────────────────────────
  wriothesley: [{
    name: 'Cryo DPS',
    priority: 1,
    artifacts: ['Marechaussee Hunter'],
    weapons: ['Cashflow Supervision', 'Prototype Amber', 'Tulaytullah\'s Remembrance', 'Sacrificial Jade'],
    mainStats: { sands: 'ATK%', goblet: 'Cryo DMG Bonus%', circlet: 'CRIT Rate%' },
    substats: ['CRIT Rate%', 'CRIT DMG%', 'ATK%', 'Energy Recharge%'],
    notes: 'Marechaussee Hunter synergizes with his HP-spending Skill mechanic for stacking CRIT Rate. Pair with Furina for maximum HP fluctuation buffs. His special Charged Attacks are the primary source of damage.',
    talentPriority: ['Normal', 'Skill', 'Burst'],
    talentLevels: { normal: 13, skill: 9, burst: 9 },
    teamComp: [
      { role: 'Hydro Support', options: ['Furina', 'Kokomi', 'Mona'] },
      { role: 'Healer', options: ['Baizhu', 'Jean', 'Charlotte'] },
      { role: 'Flex', options: ['Kazuha', 'Zhongli', 'Shenhe'] },
    ],
  }],

  // ── Arataki Itto ─────────────────────────────────────────────────
  'arataki-itto': [{
    name: 'Geo DPS',
    priority: 1,
    artifacts: ['Husk of Opulent Dreams'],
    weapons: ['Redhorn Stonethresher', 'Serpent Spine', 'Whiteblind', 'Blackcliff Slasher'],
    mainStats: { sands: 'DEF%', goblet: 'Geo DMG Bonus%', circlet: 'CRIT DMG%' },
    substats: ['CRIT DMG%', 'CRIT Rate%', 'DEF%', 'Energy Recharge%'],
    notes: 'Itto\'s Burst converts DEF into ATK — stack DEF% on all slots. Husk of Opulent Dreams stacks DEF% + Geo DMG% while off-field (Itto is often swapping, so easy to stack). Run with Gorou for DEF buffs.',
    talentPriority: ['Normal', 'Burst', 'Skill'],
    talentLevels: { normal: 13, skill: 9, burst: 13 },
    teamComp: [
      { role: 'DEF Buffer', options: ['Gorou'], notes: 'Near-mandatory for Itto' },
      { role: 'Geo Battery', options: ['Albedo', 'Zhongli'] },
      { role: 'Healer / Flex', options: ['Fischl', 'Bennett', 'Kuki Shinobu'] },
    ],
  }],

  // ── Noelle ───────────────────────────────────────────────────────
  noelle: [{
    name: 'Geo DPS / Healer',
    priority: 1,
    artifacts: ['Husk of Opulent Dreams'],
    weapons: ['Redhorn Stonethresher', 'Serpent Spine', 'Whiteblind', 'Favonius Greatsword'],
    mainStats: { sands: 'DEF%', goblet: 'Geo DMG Bonus%', circlet: 'CRIT DMG%' },
    substats: ['CRIT DMG%', 'CRIT Rate%', 'DEF%', 'Energy Recharge%'],
    notes: 'Noelle\'s C6 converts DEF into ATK during Burst — stack DEF%. Needs ≥160% ER for comfortable Burst uptime (cost 80). Husk of Opulent Dreams stacks DEF% + Geo DMG% while out of field.',
    talentPriority: ['Normal', 'Burst', 'Skill'],
    talentLevels: { normal: 13, skill: 9, burst: 13 },
    teamComp: [
      { role: 'Geo Resonance', options: ['Gorou', 'Albedo', 'Zhongli'], notes: '+15% Geo DMG from resonance' },
      { role: 'Battery', options: ['Fischl', 'Bennet'] },
      { role: 'Sub-DPS', options: ['Fischl', 'Beidou'] },
    ],
  }],

  // ── Beidou ───────────────────────────────────────────────────────
  beidou: [{
    name: 'Off-field Electro DPS',
    priority: 1,
    artifacts: ['Emblem of Severed Fate'],
    weapons: ['Wolf\'s Gravestone', 'Serpent Spine', 'Luxurious Sea-Lord', 'Favonius Greatsword'],
    mainStats: { sands: 'ATK%', goblet: 'Electro DMG Bonus%', circlet: 'CRIT Rate%' },
    substats: ['CRIT Rate%', 'CRIT DMG%', 'ATK%', 'Energy Recharge%'],
    notes: 'Emblem of Severed Fate is mandatory — needs ≥200% ER due to 80-cost Burst. Full-counter play is most efficient. Excellent off-field Electro applicator — pairs with Xingqiu for Taser comp.',
    talentPriority: ['Burst', 'Skill', 'Normal'],
    talentLevels: { normal: 1, skill: 9, burst: 13 },
    teamComp: [
      { role: 'Hydro Enabler', options: ['Xingqiu', 'Kokomi'] },
      { role: 'Anemo', options: ['Kazuha', 'Sucrose'] },
      { role: 'Battery / Flex', options: ['Fischl', 'Bennett'] },
    ],
  }],

  // ── Wanderer (Scaramouche) ────────────────────────────────────────
  wanderer: [{
    name: 'Anemo DPS',
    priority: 1,
    artifacts: ['Desert Pavilion Chronicle'],
    weapons: ['Tulaytullah\'s Remembrance', 'Skyward Atlas', 'Kagura\'s Verity', 'Prototype Amber'],
    mainStats: { sands: 'ATK%', goblet: 'Anemo DMG Bonus%', circlet: 'CRIT DMG%' },
    substats: ['CRIT DMG%', 'CRIT Rate%', 'ATK%', 'Energy Recharge%'],
    notes: 'Desert Pavilion Chronicle gives +40% Normal/Charged ATK speed boost + 40% more Anemo DMG — ideal for Wanderer\'s Hover state. Faruzan is near-mandatory for the -30% Anemo RES shred and ATK buff.',
    talentPriority: ['Normal', 'Skill', 'Burst'],
    talentLevels: { normal: 13, skill: 9, burst: 9 },
    teamComp: [
      { role: 'Anemo Support', options: ['Faruzan'], notes: 'Near-mandatory — massive Anemo buff + RES shred' },
      { role: 'Buffer', options: ['Bennett', 'Jean'] },
      { role: 'Sub-DPS', options: ['Fischl', 'Xingqiu', 'Layla'] },
    ],
  }],
}

async function seedBuilds() {
  console.log('\n=== Seeding Curated Builds ===')
  const forceBuilds = process.argv.includes('--force-builds')
  let updated = 0, skipped = 0

  for (const [slug, builds] of Object.entries(BUILDS_DATA)) {
    // Safe by default: only write if the character has no builds yet.
    // Pass --force-builds to overwrite (e.g. after editing BUILDS_DATA).
    const filter = forceBuilds
      ? { slug }
      : { slug, 'builds.0': { $exists: false } }

    const result = await Character.findOneAndUpdate(
      filter,
      { $set: { builds } },
      { new: false }
    )
    if (result) {
      updated++
    } else {
      const exists = await Character.exists({ slug })
      if (exists) skipped++
      else console.log(`  WARN: character "${slug}" not found — skipping`)
    }
  }

  if (skipped > 0) {
    console.log(`  Updated ${updated} characters, skipped ${skipped} (already have builds — use --force-builds to overwrite)`)
  } else {
    console.log(`  Updated builds for ${updated} characters`)
  }
}

// ── Phase 11: JA / ZH Translations ───────────────────────────────

async function upsertTrans(
  entityType: 'character' | 'weapon' | 'artifact' | 'item' | 'mob' | 'domain',
  slug: string,
  locale: 'pt' | 'ja' | 'zh',
  fields: Record<string, string | { name: string; description: string }[] | undefined>,
) {
  const clean: Record<string, any> = {}
  for (const [k, v] of Object.entries(fields)) {
    if (Array.isArray(v)) { if (v.length > 0) clean[k] = v }
    else if (typeof v === 'string' && v) clean[k] = v
  }
  if (!Object.keys(clean).length) return
  await Translation.findOneAndUpdate(
    { entityType, slug, locale },
    { $set: { fields: clean } },
    { upsert: true, new: true }
  )
}

function buildTalentsLocale(talentData: any): { name: string; description: string }[] {
  if (!talentData) return []
  const result: { name: string; description: string }[] = []
  for (const key of ['combat1', 'combat2', 'combat3', 'passive1', 'passive2', 'passive3']) {
    const slot = talentData[key]
    if (slot?.name) result.push({ name: slot.name, description: slot.description ?? '' })
  }
  return result
}

function buildConstellationsLocale(consData: any): { name: string; description: string }[] {
  if (!consData) return []
  const result: { name: string; description: string }[] = []
  for (let i = 1; i <= 6; i++) {
    const slot = consData[`c${i}`]
    if (slot?.name) result.push({ name: slot.name, description: slot.description ?? '' })
  }
  return result
}

async function seedJaZhTranslations() {
  console.log('\n=== Seeding JA/ZH Translations ===')

  // ── Characters ────────────────────────────────────────────────────
  {
    const names: string[] = (db.characters as any)('names', { matchCategories: true }) ?? []
    for (const name of names) {
      const cJa: any = (db.characters as any)(name, { resultLanguage: 'japanese' })
      const cZh: any = (db.characters as any)(name, { resultLanguage: 'chinese' })
      const tJa: any = (db.talents as any)(name, { resultLanguage: 'japanese' })
      const tZh: any = (db.talents as any)(name, { resultLanguage: 'chinese' })
      const consJa: any = (db.constellations as any)(name, { resultLanguage: 'japanese' })
      const consZh: any = (db.constellations as any)(name, { resultLanguage: 'chinese' })
      const slug = nameToSlug(name)
      await upsertTrans('character', slug, 'ja', {
        nameJa:            cJa?.name,
        descriptionJa:     cJa?.description,
        regionJa:          cJa?.region,
        talentsJa:         buildTalentsLocale(tJa),
        constellationsJa:  buildConstellationsLocale(consJa),
      })
      await upsertTrans('character', slug, 'zh', {
        nameZh:            cZh?.name,
        descriptionZh:     cZh?.description,
        regionZh:          cZh?.region,
        talentsZh:         buildTalentsLocale(tZh),
        constellationsZh:  buildConstellationsLocale(consZh),
      })
    }
    console.log(`  Characters: ${names.length} × 2 locales`)
  }

  // ── Weapons ───────────────────────────────────────────────────────
  {
    const names: string[] = (db.weapons as any)('names', { matchCategories: true }) ?? []
    for (const name of names) {
      const wJa: any = (db.weapons as any)(name, { resultLanguage: 'japanese' })
      const wZh: any = (db.weapons as any)(name, { resultLanguage: 'chinese' })
      const slug = nameToSlug(name)
      await upsertTrans('weapon', slug, 'ja', {
        nameJa:    wJa?.name,
        passiveJa: wJa?.r1?.description ? `${wJa?.effectName ?? ''}: ${wJa.r1.description}`.trim() : undefined,
      })
      await upsertTrans('weapon', slug, 'zh', {
        nameZh:    wZh?.name,
        passiveZh: wZh?.r1?.description ? `${wZh?.effectName ?? ''}: ${wZh.r1.description}`.trim() : undefined,
      })
    }
    console.log(`  Weapons: ${names.length} × 2 locales`)
  }

  // ── Artifacts ─────────────────────────────────────────────────────
  {
    const names: string[] = (db.artifacts as any)('names', { matchCategories: true }) ?? []
    for (const name of names) {
      const aJa: any = (db.artifacts as any)(name, { resultLanguage: 'japanese' })
      const aZh: any = (db.artifacts as any)(name, { resultLanguage: 'chinese' })
      const slug = nameToSlug(name)
      await upsertTrans('artifact', slug, 'ja', {
        nameJa:      aJa?.name,
        set2BonusJa: aJa?.effect2Pc,
        set4BonusJa: aJa?.effect4Pc,
      })
      await upsertTrans('artifact', slug, 'zh', {
        nameZh:      aZh?.name,
        set2BonusZh: aZh?.effect2Pc,
        set4BonusZh: aZh?.effect4Pc,
      })
    }
    console.log(`  Artifacts: ${names.length} × 2 locales`)
  }

  // ── Items (Materials) ──────────────────────────────────────────────
  {
    const RELEVANT_TYPES = new Set([
      'Character and Weapon Enhancement Material',
      'Character Level-Up Material',
      'Character Ascension Material',
      'Character Talent Material',
      'Weapon Ascension Material',
      'Local Specialty (Mondstadt)', 'Local Specialty (Liyue)',
      'Local Specialty (Inazuma)', 'Local Specialty (Sumeru)',
      'Local Specialty (Fontaine)', 'Local Specialty (Natlan)',
      'Local Specialty (Nod-Krai)',
    ])
    const names: string[] = (db.materials as any)('names', { matchCategories: true }) ?? []
    let count = 0
    for (const name of names) {
      const mat: any = (db.materials as any)(name)
      if (!mat || !RELEVANT_TYPES.has(mat.typeText)) continue
      const mJa: any = (db.materials as any)(name, { resultLanguage: 'japanese' })
      const mZh: any = (db.materials as any)(name, { resultLanguage: 'chinese' })
      const slug = nameToSlug(name)
      await upsertTrans('item', slug, 'ja', {
        nameJa:        mJa?.name,
        descriptionJa: mJa?.description,
      })
      await upsertTrans('item', slug, 'zh', {
        nameZh:        mZh?.name,
        descriptionZh: mZh?.description,
      })
      count++
    }
    console.log(`  Items: ${count} × 2 locales`)
  }

  // ── Mobs / Enemies ────────────────────────────────────────────────
  {
    const names: string[] = (db.enemies as any)('names', { matchCategories: true }) ?? []
    for (const name of names) {
      const eJa: any = (db.enemies as any)(name, { resultLanguage: 'japanese' })
      const eZh: any = (db.enemies as any)(name, { resultLanguage: 'chinese' })
      const slug = nameToSlug(name)
      await upsertTrans('mob', slug, 'ja', {
        nameJa:        eJa?.name,
        descriptionJa: eJa?.description,
      })
      await upsertTrans('mob', slug, 'zh', {
        nameZh:        eZh?.name,
        descriptionZh: eZh?.description,
      })
    }
    console.log(`  Mobs: ${names.length} × 2 locales`)
  }

  // ── Domains ───────────────────────────────────────────────────────
  {
    const dnames: string[] = (db.domains as any)('names', { matchCategories: true }) ?? []
    // Group by entranceName (same logic as seedDomains)
    const seen = new Set<string>()
    for (const dn of dnames) {
      const d: any = (db.domains as any)(dn)
      if (!d) continue
      const entranceName: string = d.entranceName
      if (seen.has(entranceName)) continue
      seen.add(entranceName)
      const dJa: any = (db.domains as any)(dn, { resultLanguage: 'japanese' })
      const dZh: any = (db.domains as any)(dn, { resultLanguage: 'chinese' })
      const slug = nameToSlug(entranceName)
      await upsertTrans('domain', slug, 'ja', {
        nameJa:        dJa?.entranceName,
        descriptionJa: dJa?.description,
      })
      await upsertTrans('domain', slug, 'zh', {
        nameZh:        dZh?.entranceName,
        descriptionZh: dZh?.description,
      })
    }
    console.log(`  Domains: ${seen.size} × 2 locales`)
  }

  console.log('  JA/ZH translations done.')
}

// ── Phase 12: PT-BR Translations ──────────────────────────────────

async function seedPtTranslations() {
  console.log('\n=== Seeding PT-BR Translations ===')

  // ── Characters ────────────────────────────────────────────────────
  {
    const names: string[] = (db.characters as any)('names', { matchCategories: true }) ?? []
    for (const name of names) {
      const cPt: any = (db.characters as any)(name, { resultLanguage: 'portuguese' })
      const tPt: any = (db.talents as any)(name, { resultLanguage: 'portuguese' })
      const consPt: any = (db.constellations as any)(name, { resultLanguage: 'portuguese' })
      const slug = nameToSlug(name)
      await upsertTrans('character', slug, 'pt', {
        namePt:            cPt?.name,
        descriptionPt:     cPt?.description,
        regionPt:          cPt?.region,
        talentsPt:         buildTalentsLocale(tPt),
        constellationsPt:  buildConstellationsLocale(consPt),
      })
    }
    console.log(`  Characters: ${names.length} locales PT`)
  }

  // ── Weapons ───────────────────────────────────────────────────────
  {
    const names: string[] = (db.weapons as any)('names', { matchCategories: true }) ?? []
    for (const name of names) {
      const wPt: any = (db.weapons as any)(name, { resultLanguage: 'portuguese' })
      const slug = nameToSlug(name)
      await upsertTrans('weapon', slug, 'pt', {
        namePt:    wPt?.name,
        passivePt: wPt?.r1?.description ? `${wPt?.effectName ?? ''}: ${wPt.r1.description}`.trim() : undefined,
      })
    }
    console.log(`  Weapons: ${names.length} locales PT`)
  }

  // ── Artifacts ─────────────────────────────────────────────────────
  {
    const names: string[] = (db.artifacts as any)('names', { matchCategories: true }) ?? []
    for (const name of names) {
      const aPt: any = (db.artifacts as any)(name, { resultLanguage: 'portuguese' })
      const slug = nameToSlug(name)
      await upsertTrans('artifact', slug, 'pt', {
        namePt:      aPt?.name,
        set2BonusPt: aPt?.effect2Pc,
        set4BonusPt: aPt?.effect4Pc,
      })
    }
    console.log(`  Artifacts: ${names.length} locales PT`)
  }

  // ── Items (Materials) ─────────────────────────────────────────────
  {
    const RELEVANT_TYPES = new Set([
      'Character and Weapon Enhancement Material',
      'Character Level-Up Material',
      'Character Ascension Material',
      'Character Talent Material',
      'Weapon Ascension Material',
      'Local Specialty (Mondstadt)', 'Local Specialty (Liyue)',
      'Local Specialty (Inazuma)', 'Local Specialty (Sumeru)',
      'Local Specialty (Fontaine)', 'Local Specialty (Natlan)',
      'Local Specialty (Nod-Krai)',
    ])
    const names: string[] = (db.materials as any)('names', { matchCategories: true }) ?? []
    let count = 0
    for (const name of names) {
      const mat: any = (db.materials as any)(name)
      if (!mat || !RELEVANT_TYPES.has(mat.typeText)) continue
      const mPt: any = (db.materials as any)(name, { resultLanguage: 'portuguese' })
      const slug = nameToSlug(name)
      await upsertTrans('item', slug, 'pt', {
        namePt:        mPt?.name,
        descriptionPt: mPt?.description,
      })
      count++
    }
    console.log(`  Items: ${count} locales PT`)
  }

  // ── Mobs / Enemies ────────────────────────────────────────────────
  {
    const names: string[] = (db.enemies as any)('names', { matchCategories: true }) ?? []
    for (const name of names) {
      const ePt: any = (db.enemies as any)(name, { resultLanguage: 'portuguese' })
      const slug = nameToSlug(name)
      await upsertTrans('mob', slug, 'pt', {
        namePt:        ePt?.name,
        descriptionPt: ePt?.description,
      })
    }
    console.log(`  Mobs: ${names.length} locales PT`)
  }

  // ── Domains ───────────────────────────────────────────────────────
  {
    const dnames: string[] = (db.domains as any)('names', { matchCategories: true }) ?? []
    const seen = new Set<string>()
    for (const dn of dnames) {
      const d: any = (db.domains as any)(dn)
      if (!d) continue
      const entranceName: string = d.entranceName
      if (seen.has(entranceName)) continue
      seen.add(entranceName)
      const dPt: any = (db.domains as any)(dn, { resultLanguage: 'portuguese' })
      const slug = nameToSlug(entranceName)
      await upsertTrans('domain', slug, 'pt', {
        namePt:        dPt?.entranceName,
        descriptionPt: dPt?.description,
      })
    }
    console.log(`  Domains: ${seen.size} locales PT`)
  }

  console.log('  PT-BR translations done.')
}

// ── Main ───────────────────────────────────────────────────────────

async function main() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    console.error('ERROR: MONGODB_URI not set in .env.local')
    process.exit(1)
  }

  console.log('Connecting to MongoDB...')
  await mongoose.connect(uri)
  console.log('Connected.')

  await seedItems()
  await seedMobs()
  await seedArtifacts()
  await seedWeapons()
  await seedCharacters()
  await seedMora()
  await seedDomains()
  await seedCraftRecipes()
  await seedMobDrops()
  await seedItemDomainLinks()
  await seedBuilds()
  await seedJaZhTranslations()
  await seedPtTranslations()

  console.log('\n=== Seed complete ===')
  await mongoose.disconnect()
}

main().catch(err => {
  console.error('Seed failed:', err)
  process.exit(1)
})
