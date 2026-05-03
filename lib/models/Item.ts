import mongoose, { Schema, Document, Model } from 'mongoose'

export interface ICraftRecipe {
  station: 'crafting_bench' | 'forge' | 'strongbox' | 'parametric_transformer'
  inputs: { itemSlug: string; quantity: number }[]
  moraCost?: number
  craftingTime?: number   // minutes — mainly relevant for forge
  outputQuantity?: number // items produced per craft, default 1
  notes?: string
}

export interface IItem extends Document {
  slug: string
  name: string
  type: 'common' | 'elite' | 'local' | 'boss' | 'weekly' | 'gem' | 'book' | 'currency' | 'other'
  rarity?: number
  thumbnail?: string
  description?: string
  source?: string
  droppedBy?: { mobSlug: string; dropRate: string }[]
  domainSlugs?: string[]
  craftRecipes?: ICraftRecipe[]
  createdAt: Date
  updatedAt: Date
}

const CraftRecipeSchema = new Schema<ICraftRecipe>(
  {
    station:        { type: String, required: true, enum: ['crafting_bench', 'forge', 'strongbox', 'parametric_transformer'] },
    inputs:         [{ itemSlug: String, quantity: Number }],
    moraCost:       Number,
    craftingTime:   Number,
    outputQuantity: Number,
    notes:          String,
  },
  { _id: false }
)

const ItemSchema = new Schema<IItem>(
  {
    slug:          { type: String, required: true, unique: true },
    name:          { type: String, required: true },
    type:          { type: String, required: true, enum: ['common', 'elite', 'local', 'boss', 'weekly', 'gem', 'book', 'currency', 'other'], default: 'common' },
    rarity:        { type: Number, min: 1, max: 5 },
    thumbnail:     String,
    description:   String,
    source:        String,
    droppedBy:     [{ mobSlug: String, dropRate: String }],
    domainSlugs:   [String],
    craftRecipes:  [CraftRecipeSchema],
  },
  { timestamps: true }
)

const Item: Model<IItem> =
  mongoose.models.Item || mongoose.model<IItem>('Item', ItemSchema)

export default Item
