// Shared constants that can be safely imported by BOTH server and client components
// Keep these in a separate file from Mongoose models (which are server-only)

export const ELEMENTS = ['Pyro', 'Hydro', 'Anemo', 'Geo', 'Electro', 'Cryo', 'Dendro'] as const
export type Element = typeof ELEMENTS[number]

export const WEAPON_TYPES = ['Sword', 'Claymore', 'Polearm', 'Bow', 'Catalyst'] as const
export type WeaponType = typeof WEAPON_TYPES[number]

export const RARITIES = [5, 4] as const
export type Rarity = typeof RARITIES[number]

// Standard Genshin Impact ascension bonus stats
export const ASCENSION_STATS = [
  'HP%', 'ATK%', 'DEF%',
  'Elemental Mastery',
  'Energy Recharge%',
  'CRIT Rate%', 'CRIT DMG%',
  'Pyro DMG Bonus%', 'Hydro DMG Bonus%', 'Anemo DMG Bonus%',
  'Geo DMG Bonus%', 'Electro DMG Bonus%', 'Cryo DMG Bonus%',
  'Dendro DMG Bonus%', 'Physical DMG Bonus%',
  'Healing Bonus%',
] as const
export type AscensionStat = typeof ASCENSION_STATS[number]

export const TIER_VALUES = ['SS', 'S', 'A', 'B', 'C'] as const
export type Tier = typeof TIER_VALUES[number]

export const CRAFT_STATIONS = ['crafting_bench', 'forge', 'strongbox', 'parametric_transformer'] as const
export type CraftStation = typeof CRAFT_STATIONS[number]

export const CRAFT_STATION_LABELS: Record<string, string> = {
  crafting_bench:          'Bancada de Alquimia / Crafting Bench',
  forge:                   'Forja / Forge',
  strongbox:               'Caixa Forte / Strongbox',
  parametric_transformer:  'Transformador Paramétrico / Parametric Transformer',
}
