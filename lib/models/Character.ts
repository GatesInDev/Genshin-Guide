import mongoose, { Schema, Document, Model } from 'mongoose'

export type Element = 'Pyro' | 'Hydro' | 'Anemo' | 'Geo' | 'Electro' | 'Cryo' | 'Dendro'
export type WeaponType = 'Sword' | 'Claymore' | 'Polearm' | 'Bow' | 'Catalyst'
export type Rarity = 4 | 5

export interface ITalent {
  name: string
  namePt: string
  type: 'Normal' | 'Skill' | 'Burst' | 'Passive'
  description: string
  descriptionPt: string
}

export interface IBuild {
  name: string
  namePt: string
  artifacts: string[]
  weapons: string[]
  mainStats: { sands: string; goblet: string; circlet: string }
  substats: string[]
  notes: string
  notesPt: string
}

export interface IMaterial {
  name: string
  quantity: number
}

export interface ICharacter extends Document {
  slug: string
  name: string
  namePt: string
  element: Element
  weaponType: WeaponType
  rarity: Rarity
  region: string
  thumbnail: string
  splashArt: string
  description: string
  descriptionPt: string
  constellation: string
  baseHp: number
  baseAtk: number
  baseDef: number
  ascensionStat: string
  talents: ITalent[]
  builds: IBuild[]
  ascensionMaterials: IMaterial[]
  talentMaterials: IMaterial[]
  createdAt: Date
  updatedAt: Date
}

const TalentSchema = new Schema<ITalent>({
  name: String,
  namePt: String,
  type: { type: String, enum: ['Normal', 'Skill', 'Burst', 'Passive'] },
  description: String,
  descriptionPt: String,
})

const BuildSchema = new Schema<IBuild>({
  name: String,
  namePt: String,
  artifacts: [String],
  weapons: [String],
  mainStats: { sands: String, goblet: String, circlet: String },
  substats: [String],
  notes: String,
  notesPt: String,
})

const MaterialSchema = new Schema<IMaterial>({
  name: String,
  quantity: Number,
})

const CharacterSchema = new Schema<ICharacter>(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    namePt: String,
    element: { type: String, required: true, enum: ['Pyro', 'Hydro', 'Anemo', 'Geo', 'Electro', 'Cryo', 'Dendro'] },
    weaponType: { type: String, required: true, enum: ['Sword', 'Claymore', 'Polearm', 'Bow', 'Catalyst'] },
    rarity: { type: Number, required: true, enum: [4, 5] },
    region: String,
    thumbnail: String,
    splashArt: String,
    description: String,
    descriptionPt: String,
    constellation: String,
    baseHp: Number,
    baseAtk: Number,
    baseDef: Number,
    ascensionStat: String,
    talents: [TalentSchema],
    builds: [BuildSchema],
    ascensionMaterials: [MaterialSchema],
    talentMaterials: [MaterialSchema],
  },
  { timestamps: true }
)

const Character: Model<ICharacter> =
  mongoose.models.Character || mongoose.model<ICharacter>('Character', CharacterSchema)

export default Character
