import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IArtifact extends Document {
  slug: string
  name: string
  thumbnail?: string
  set2Bonus?: string
  set4Bonus?: string
  domain?: string
}

const ArtifactSchema = new Schema<IArtifact>(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    thumbnail: String,
    set2Bonus: String,
    set4Bonus: String,
    domain: String,
  },
  { timestamps: true }
)

const Artifact: Model<IArtifact> =
  mongoose.models.Artifact || mongoose.model<IArtifact>('Artifact', ArtifactSchema)

export default Artifact
