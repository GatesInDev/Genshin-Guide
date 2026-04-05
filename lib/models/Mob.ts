import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IMob extends Document {
  slug: string
  name: string
  namePt?: string
  type: 'common' | 'elite' | 'boss' | 'weekly' | 'other'
  region?: string
  regionPt?: string
  thumbnail?: string
  description?: string
  descriptionPt?: string
  createdAt: Date
  updatedAt: Date
}

const MobSchema = new Schema<IMob>(
  {
    slug:          { type: String, required: true, unique: true },
    name:          { type: String, required: true },
    namePt:        String,
    type:          { type: String, required: true, enum: ['common', 'elite', 'boss', 'weekly', 'other'], default: 'common' },
    region:        String,
    regionPt:      String,
    thumbnail:     String,
    description:   String,
    descriptionPt: String,
  },
  { timestamps: true }
)

const Mob: Model<IMob> =
  mongoose.models.Mob || mongoose.model<IMob>('Mob', MobSchema)

export default Mob
