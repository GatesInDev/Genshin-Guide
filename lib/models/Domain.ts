import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IDomainPhase {
  levelName: string           // "I", "II", "III", "IV"
  requiredAR: number
  recommendLevel: number
  drops?: { itemSlug: string }[]   // items/artifacts that drop at this specific phase
}

export interface IWeeklyGroup {
  group: number               // 0 = Mon/Thu, 1 = Tue/Fri, 2 = Wed/Sat
  label?: string              // optional e.g. "Freedom, Resistance, Ballad"
  drops: { itemSlug: string }[]
}

export interface IDomain extends Document {
  slug: string
  name: string
  thumbnail?: string
  region?: string
  description?: string
  types?: ('artifacts' | 'weapons' | 'talent' | 'weapon_ascension' | 'trounce' | 'one_time')[]
  unlockLevels?: IDomainPhase[]
  weeklyGroups?: IWeeklyGroup[]
  createdAt: Date
  updatedAt: Date
}

const DomainPhaseSchema = new Schema<IDomainPhase>(
  {
    levelName:      { type: String, required: true },
    requiredAR:     Number,
    recommendLevel: Number,
    drops:          [{ itemSlug: String }],
  },
  { _id: false }
)

const WeeklyGroupSchema = new Schema<IWeeklyGroup>(
  {
    group: { type: Number, required: true },
    label: String,
    drops: [{ itemSlug: String }],
  },
  { _id: false }
)

const DomainSchema = new Schema<IDomain>(
  {
    slug:         { type: String, required: true, unique: true },
    name:         { type: String, required: true },
    thumbnail:    String,
    region:       String,
    description:  String,
    types:        [{ type: String, enum: ['artifacts', 'weapons', 'talent', 'weapon_ascension', 'trounce', 'one_time'] }],
    unlockLevels: [DomainPhaseSchema],
    weeklyGroups: [WeeklyGroupSchema],
  },
  { timestamps: true }
)

const Domain: Model<IDomain> =
  mongoose.models.Domain || mongoose.model<IDomain>('Domain', DomainSchema)

export default Domain
