import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IDropItem {
  itemSlug: string
  dropRate?: string
}

export interface IDropTier {
  tier: string        // e.g. "Lv. 1–39", "Lv. 40–59", "Lv. 60+"
  minLevel?: number
  maxLevel?: number
  items: IDropItem[]
}

export interface IWeeklyPhase {
  label: string        // "Phase I", "Phase II", "Phase III", "Phase IV"
  unlockAR: number     // Adventure Rank required to unlock this phase
  bossMatsCount: string // "×1", "×1–2", "×2–3", "×3–4"
  items: IDropItem[]   // Elemental gems available at this phase
}

export interface IMob extends Document {
  slug: string
  name: string
  type: 'common' | 'elite' | 'boss' | 'weekly' | 'other'
  region?: string
  thumbnail?: string
  description?: string
  drops?: IDropTier[]
  weeklyPhases?: IWeeklyPhase[]
  createdAt: Date
  updatedAt: Date
}

const DropItemSchema = new Schema<IDropItem>(
  { itemSlug: { type: String, required: true }, dropRate: String },
  { _id: false }
)

const DropTierSchema = new Schema<IDropTier>(
  {
    tier:     { type: String, required: true },
    minLevel: Number,
    maxLevel: Number,
    items:    { type: [DropItemSchema], default: [] },
  },
  { _id: false }
)

const WeeklyPhaseSchema = new Schema<IWeeklyPhase>(
  {
    label:         { type: String, required: true },
    unlockAR:      { type: Number, required: true },
    bossMatsCount: { type: String, required: true },
    items:         { type: [DropItemSchema], default: [] },
  },
  { _id: false }
)

const MobSchema = new Schema<IMob>(
  {
    slug:          { type: String, required: true, unique: true },
    name:          { type: String, required: true },
    type:          { type: String, required: true, enum: ['common', 'elite', 'boss', 'weekly', 'other'], default: 'common' },
    region:        String,
    thumbnail:     String,
    description:   String,
    drops:         { type: [DropTierSchema], default: undefined },
    weeklyPhases:  { type: [WeeklyPhaseSchema], default: undefined },
  },
  { timestamps: true }
)

const Mob: Model<IMob> =
  mongoose.models.Mob || mongoose.model<IMob>('Mob', MobSchema)

export default Mob
