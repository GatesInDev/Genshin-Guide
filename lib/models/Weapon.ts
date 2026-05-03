import mongoose, { Schema, Document, Model } from 'mongoose'
import type { WeaponType } from './Character'

export interface IWeaponStatRow {
  level: string    // e.g. "Lv. 1", "Lv. 20", "Lv. 20+"
  atk: string      // e.g. "44"
  subStat?: string // e.g. "6.0%"
}

export interface IWeaponAscensionPhase {
  phase: number      // 1–6
  levelCap: number   // new max level after this phase: 40, 50, 60, 70, 80, 90
  mora: number
  materials: { itemSlug: string; quantity: number }[]
}

export interface IWeapon extends Document {
  slug: string
  name: string
  type: WeaponType
  rarity: 1 | 2 | 3 | 4 | 5
  baseAtk?: number
  maxAtk?: number
  subStat?: string
  subStatValue?: string
  passive?: string
  thumbnail?: string
  description?: string
  ascensionMaterials?: { itemSlug: string; amount?: number }[]
  statTable?: IWeaponStatRow[]
  ascensionPhases?: IWeaponAscensionPhase[]
}

const WeaponStatRowSchema = new Schema<IWeaponStatRow>(
  { level: String, atk: String, subStat: String },
  { _id: false }
)

const WeaponAscensionPhaseSchema = new Schema<IWeaponAscensionPhase>(
  {
    phase:     { type: Number, required: true },
    levelCap:  { type: Number, required: true },
    mora:      { type: Number, required: true },
    materials: [{ itemSlug: String, quantity: Number }],
  },
  { _id: false }
)

const WeaponSchema = new Schema<IWeapon>(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    type: { type: String, required: true, enum: ['Sword', 'Claymore', 'Polearm', 'Bow', 'Catalyst'] },
    rarity: { type: Number, required: true, enum: [1, 2, 3, 4, 5] },
    baseAtk: Number,
    maxAtk: Number,
    subStat: String,
    subStatValue: String,
    passive: String,
    thumbnail: String,
    description: String,
    ascensionMaterials: [{ itemSlug: String, amount: Number }],
    statTable:        [WeaponStatRowSchema],
    ascensionPhases:  [WeaponAscensionPhaseSchema],
  },
  { timestamps: true }
)

const Weapon: Model<IWeapon> =
  mongoose.models.Weapon || mongoose.model<IWeapon>('Weapon', WeaponSchema)

export default Weapon
