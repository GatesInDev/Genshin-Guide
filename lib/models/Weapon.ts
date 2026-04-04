import mongoose, { Schema, Document, Model } from 'mongoose'
import type { WeaponType } from './Character'

export interface IWeapon extends Document {
  slug: string
  name: string
  namePt: string
  type: WeaponType
  rarity: 1 | 2 | 3 | 4 | 5
  baseAtk: number
  subStat: string
  subStatValue: string
  passive: string
  passivePt: string
  thumbnail: string
  description: string
  descriptionPt: string
}

const WeaponSchema = new Schema<IWeapon>(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    namePt: String,
    type: { type: String, required: true, enum: ['Sword', 'Claymore', 'Polearm', 'Bow', 'Catalyst'] },
    rarity: { type: Number, required: true, enum: [1, 2, 3, 4, 5] },
    baseAtk: Number,
    subStat: String,
    subStatValue: String,
    passive: String,
    passivePt: String,
    thumbnail: String,
    description: String,
    descriptionPt: String,
  },
  { timestamps: true }
)

const Weapon: Model<IWeapon> =
  mongoose.models.Weapon || mongoose.model<IWeapon>('Weapon', WeaponSchema)

export default Weapon
