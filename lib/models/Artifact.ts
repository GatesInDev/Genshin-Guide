import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IArtifact extends Document {
  slug: string
  name: string
  namePt: string
  thumbnail: string
  set2Bonus: string
  set2BonusPt: string
  set4Bonus: string
  set4BonusPt: string
  domain: string
}

const ArtifactSchema = new Schema<IArtifact>(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    namePt: String,
    thumbnail: String,
    set2Bonus: String,
    set2BonusPt: String,
    set4Bonus: String,
    set4BonusPt: String,
    domain: String,
  },
  { timestamps: true }
)

const Artifact: Model<IArtifact> =
  mongoose.models.Artifact || mongoose.model<IArtifact>('Artifact', ArtifactSchema)

export default Artifact
