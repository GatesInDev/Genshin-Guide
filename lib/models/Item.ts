import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IItem extends Document {
  slug: string
  name: string
  namePt?: string
  type: 'common' | 'elite' | 'local' | 'boss' | 'weekly' | 'gem' | 'book' | 'other'
  rarity?: number        // 1-5
  thumbnail?: string
  description?: string
  descriptionPt?: string
  source?: string        // where to obtain it
  sourcePt?: string
  droppedBy?: { mobSlug: string; dropRate: string }[]
  createdAt: Date
  updatedAt: Date
}

const ItemSchema = new Schema<IItem>(
  {
    slug:          { type: String, required: true, unique: true },
    name:          { type: String, required: true },
    namePt:        String,
    type:          { type: String, required: true, enum: ['common', 'elite', 'local', 'boss', 'weekly', 'gem', 'book', 'other'], default: 'common' },
    rarity:        { type: Number, min: 1, max: 5 },
    thumbnail:     String,
    description:   String,
    descriptionPt: String,
    source:        String,
    sourcePt:      String,
    droppedBy:     [{ mobSlug: String, dropRate: String }],
  },
  { timestamps: true }
)

const Item: Model<IItem> =
  mongoose.models.Item || mongoose.model<IItem>('Item', ItemSchema)

export default Item
