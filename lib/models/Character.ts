import mongoose, { Schema, Document, Model } from 'mongoose'
import { ASCENSION_STATS } from '../constants'
import type { Element, WeaponType, Rarity, AscensionStat } from '../constants'

export type { Element, WeaponType, Rarity, AscensionStat }
export { ASCENSION_STATS }

export interface ITalent {
  name: string
  type: 'Normal' | 'Skill' | 'Burst' | 'Passive'
  description?: string
  icon?: string
  videoUrl?: string
  table?: { label: string; values: string[] }[]
}

export interface IConstellation {
  name: string
  description?: string
  icon?: string
}

export interface ITeamMember {
  role: string        // e.g. "Main DPS", "Sub DPS", "Buffer", "Healer"
  options: string[]   // character slug suggestions for that role
  notes?: string
}

export interface IBuildGuide {
  content?: string      // Markdown — English
  contentPt?: string    // Markdown — Portuguese
  contentJa?: string    // Markdown — Japanese
  contentZh?: string    // Markdown — Chinese
  source?: string       // e.g. "Keqing Mains"
  sourceUrl?: string    // e.g. "https://keqingmains.com/..."
  authors?: string[]    // theorycrafter names
}

export interface ITravelerVariant {
  element: string
  talents?: ITalent[]
  builds?: IBuild[]
  talentMaterials?: IMaterial[]
  talentLevelCosts?: IPhaseGroup[]
}

export interface IBuild {
  name: string
  priority: number
  artifacts: string[]
  weapons: string[]
  mainStats: { sands: string; goblet: string; circlet: string }
  substats: string[]
  teamComp: ITeamMember[]
  notes?: string
  // Talent upgrade priority and target levels
  talentPriority?: string[]   // e.g. ["Normal", "Skill", "Burst"]
  talentLevels?: { normal?: number; skill?: number; burst?: number }
}

export interface IMaterial {
  itemSlug?: string  // reference to Item.slug
  name: string
  thumbnail?: string
  quantity: number
}

export interface IPhaseGroup {
  phase: number   // 1–6 for ascension; use 'level' field for talents
  level?: number  // 2–10 for talent levels
  mora: number
  materials: { itemSlug?: string; name: string; quantity: number }[]
}

export interface ICharacter extends Document {
  slug: string
  name: string
  element: Element
  weaponType: WeaponType
  rarity: Rarity
  region?: string
  thumbnail?: string
  splashArt?: string
  galleryImages?: string[]
  description?: string
  constellation?: string
  statTable?: { label: string; values: string[] }[]
  baseHp?: number
  baseAtk?: number
  baseDef?: number
  baseCritRate?: number
  baseCritDmg?: number
  baseEr?: number
  baseEm?: number
  maxHp?: number
  maxAtk?: number
  maxDef?: number
  maxCritRate?: number
  maxCritDmg?: number
  maxEr?: number
  maxEm?: number
  ascensionStat?: AscensionStat
  talents?: ITalent[]
  constellations?: IConstellation[]
  constellationBg?: string
  builds?: IBuild[]
  buildGuide?: IBuildGuide
  ascensionMaterials?: IMaterial[]
  talentMaterials?: IMaterial[]
  ascensionPhases?: IPhaseGroup[]
  talentLevelCosts?: IPhaseGroup[]
  tier?: string
  birthday?: string   // "M/D" format e.g. "7/15"
  // Traveler-only
  variants?: ITravelerVariant[]
  thumbnailAlt?: string
  splashArtAlt?: string
  createdAt: Date
  updatedAt: Date
}

const TalentTableRowSchema = new Schema({
  label: String,
  values: [String]
}, { _id: false })

const TalentSchema = new Schema<ITalent>({
  name: String,
  type: { type: String, enum: ['Normal', 'Skill', 'Burst', 'Passive'] },
  description: String,
  icon: String,
  videoUrl: String,
  table: [TalentTableRowSchema],
}, { _id: false })

const ConstellationSchema = new Schema<IConstellation>({
  name: String,
  description: String,
  icon: String,
}, { _id: false })

const TeamMemberSchema = new Schema<ITeamMember>({
  role: String,
  options: [String],
  notes: String,
}, { _id: false })

const BuildSchema = new Schema<IBuild>({
  name: String,
  priority: { type: Number, default: 1 },
  artifacts: [String],
  weapons: [String],
  mainStats: { sands: String, goblet: String, circlet: String },
  substats: [String],
  teamComp: [TeamMemberSchema],
  notes: String,
  talentPriority: [String],
  talentLevels: {
    normal: { type: Number, min: 1, max: 10 },
    skill:  { type: Number, min: 1, max: 10 },
    burst:  { type: Number, min: 1, max: 10 },
  },
}, { _id: false })

const MaterialSchema = new Schema<IMaterial>({
  itemSlug:  String,
  name:      String,
  thumbnail: String,
  quantity:  Number,
}, { _id: false })

const PhaseGroupSchema = new Schema<IPhaseGroup>(
  {
    phase:     Number,
    level:     Number,
    mora:      Number,
    materials: [{ itemSlug: String, name: String, quantity: Number, _id: false }],
  },
  { _id: false }
)

const BuildGuideSchema = new Schema<IBuildGuide>({
  content:    String,
  contentPt:  String,
  contentJa:  String,
  contentZh:  String,
  source:     String,
  sourceUrl:  String,
  authors:    [String],
}, { _id: false })

const TravelerVariantSchema = new Schema<ITravelerVariant>({
  element:          String,
  talents:          [TalentSchema],
  builds:           [BuildSchema],
  talentMaterials:  [MaterialSchema],
  talentLevelCosts: [PhaseGroupSchema],
}, { _id: false })

const CharacterSchema = new Schema<ICharacter>(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    element: { type: String, required: true, enum: ['Pyro', 'Hydro', 'Anemo', 'Geo', 'Electro', 'Cryo', 'Dendro'] },
    weaponType: { type: String, required: true, enum: ['Sword', 'Claymore', 'Polearm', 'Bow', 'Catalyst'] },
    rarity: { type: Number, required: true, enum: [4, 5] },
    region: String,
    thumbnail: String,
    splashArt: String,
    galleryImages: [String],
    description: String,
    constellation: String,
    baseHp: Number,
    baseAtk: Number,
    baseDef: Number,
    baseCritRate: Number,
    baseCritDmg: Number,
    baseEr: Number,
    baseEm: Number,
    maxHp: Number,
    maxAtk: Number,
    maxDef: Number,
    maxCritRate: Number,
    maxCritDmg: Number,
    maxEr: Number,
    maxEm: Number,
    statTable: [TalentTableRowSchema],
    ascensionStat: { type: String, enum: ASCENSION_STATS },
    talents: [TalentSchema],
    constellations: [ConstellationSchema],
    constellationBg: String,
    builds: [BuildSchema],
    buildGuide: BuildGuideSchema,
    ascensionMaterials: [MaterialSchema],
    talentMaterials: [MaterialSchema],
    ascensionPhases:  [PhaseGroupSchema],
    talentLevelCosts: [PhaseGroupSchema],
    tier: String,
    birthday: String,
    variants:     [TravelerVariantSchema],
    thumbnailAlt: String,
    splashArtAlt: String,
  },
  { timestamps: true }
)

const Character: Model<ICharacter> =
  mongoose.models.Character || mongoose.model<ICharacter>('Character', CharacterSchema)

export default Character
