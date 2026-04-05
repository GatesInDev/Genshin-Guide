import mongoose, { Schema, Document, Model } from 'mongoose'
import { ASCENSION_STATS } from '../constants'
import type { Element, WeaponType, Rarity, AscensionStat } from '../constants'

export type { Element, WeaponType, Rarity, AscensionStat }
export { ASCENSION_STATS }

export interface ITalent {
  name: string
  namePt?: string
  type: 'Normal' | 'Skill' | 'Burst' | 'Passive'
  description?: string
  descriptionPt?: string
  table?: { label: string; values: string[] }[]
}

export interface ITeamMember {
  role: string        // e.g. "Main DPS", "Sub DPS", "Buffer", "Healer"
  options: string[]   // character name suggestions for that role
  notes?: string
}

export interface IBuild {
  name: string
  namePt?: string
  priority: number
  artifacts: string[]
  weapons: string[]
  mainStats: { sands: string; goblet: string; circlet: string }
  substats: string[]
  teamComp: ITeamMember[]
  notes?: string
  notesPt?: string
  // Talent upgrade priority and target levels
  talentPriority?: string[]   // e.g. ["Normal", "Skill", "Burst"]
  talentLevels?: { normal?: number; skill?: number; burst?: number }
}

export interface IMaterial {
  itemSlug?: string  // reference to Item.slug (if item exists in DB)
  name: string
  namePt?: string
  thumbnail?: string
  quantity: number
}

export interface ICharacter extends Document {
  slug: string
  name: string
  namePt?: string
  element: Element
  weaponType: WeaponType
  rarity: Rarity
  region?: string
  regionPt?: string
  thumbnail?: string
  splashArt?: string
  description?: string
  descriptionPt?: string
  constellation?: string
  constellationPt?: string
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
  builds?: IBuild[]
  ascensionMaterials?: IMaterial[]
  talentMaterials?: IMaterial[]
  tier?: string
  createdAt: Date
  updatedAt: Date
}

const TalentTableRowSchema = new Schema({
  label: String,
  values: [String]
}, { _id: false })

const TalentSchema = new Schema<ITalent>({
  name: String,
  namePt: String,
  type: { type: String, enum: ['Normal', 'Skill', 'Burst', 'Passive'] },
  description: String,
  descriptionPt: String,
  table: [TalentTableRowSchema],
}, { _id: false })

const TeamMemberSchema = new Schema<ITeamMember>({
  role: String,
  options: [String],
  notes: String,
}, { _id: false })

const BuildSchema = new Schema<IBuild>({
  name: String,
  namePt: String,
  priority: { type: Number, default: 1 },
  artifacts: [String],
  weapons: [String],
  mainStats: { sands: String, goblet: String, circlet: String },
  substats: [String],
  teamComp: [TeamMemberSchema],
  notes: String,
  notesPt: String,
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
  namePt:    String,
  thumbnail: String,
  quantity:  Number,
}, { _id: false })

const CharacterSchema = new Schema<ICharacter>(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    namePt: String,
    element: { type: String, required: true, enum: ['Pyro', 'Hydro', 'Anemo', 'Geo', 'Electro', 'Cryo', 'Dendro'] },
    weaponType: { type: String, required: true, enum: ['Sword', 'Claymore', 'Polearm', 'Bow', 'Catalyst'] },
    rarity: { type: Number, required: true, enum: [4, 5] },
    region: String,
    regionPt: String,
    thumbnail: String,
    splashArt: String,
    description: String,
    descriptionPt: String,
    constellation: String,
    constellationPt: String,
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
    builds: [BuildSchema],
    ascensionMaterials: [MaterialSchema],
    talentMaterials: [MaterialSchema],
    tier: String,
  },
  { timestamps: true }
)

const Character: Model<ICharacter> =
  mongoose.models.Character || mongoose.model<ICharacter>('Character', CharacterSchema)

export default Character
