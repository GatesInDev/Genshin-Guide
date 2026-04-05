import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IDomain extends Document {
  slug: string
  name: string
  namePt?: string
  thumbnail?: string
  region?: string
  regionPt?: string
  description?: string
  descriptionPt?: string
  types?: ('artifacts' | 'weapons' | 'talent' | 'weapon_ascension' | 'trounce' | 'one_time')[] // Tipo de domínio
  drops?: { itemSlug: string; dropRate?: string }[]
  unlockLevels?: { levelName: string; requiredAR: number; recommendLevel: number }[]
  createdAt: Date
  updatedAt: Date
}

const DomainSchema = new Schema<IDomain>(
  {
    slug:          { type: String, required: true, unique: true },
    name:          { type: String, required: true },
    namePt:        String,
    thumbnail:     String,
    region:        String,
    regionPt:      String,
    description:   String,
    descriptionPt: String,
    types:         [{ type: String, enum: ['artifacts', 'weapons', 'talent', 'weapon_ascension', 'trounce', 'one_time'] }],
    drops:         [{ itemSlug: String, dropRate: String }],
    unlockLevels:  [{ levelName: String, requiredAR: Number, recommendLevel: Number }],
  },
  { timestamps: true }
)

delete mongoose.models.Domain
const Domain: Model<IDomain> = mongoose.model<IDomain>('Domain', DomainSchema)

export default Domain
