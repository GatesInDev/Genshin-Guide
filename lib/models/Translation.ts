import mongoose, { Schema, Document, Model } from 'mongoose'

export type EntityType = 'character' | 'weapon' | 'item' | 'artifact' | 'mob' | 'domain'

/**
 * Stores locale-specific field overrides for any entity in the compendium.
 *
 * Instead of duplicating `*Pt` columns on every model, translations are kept in
 * this single collection and merged onto entities at request time via `withTranslation()`
 * from `lib/i18n.ts`.
 *
 * `fields` is a free-form object that must follow the `*Pt` naming convention so it
 * can be spread onto the base entity without colliding with English fields:
 * ```json
 * {
 *   "entityType": "character",
 *   "slug": "hu-tao",
 *   "locale": "pt",
 *   "fields": { "namePt": "Hu Tao", "descriptionPt": "Guardiã do Consultório..." }
 * }
 * ```
 */
export interface ITranslation extends Document {
  entityType: EntityType
  slug: string
  locale: string    // e.g. 'pt', 'es', 'zh-CN', 'ja'
  fields: Record<string, any>
  createdAt: Date
  updatedAt: Date
}

const TranslationSchema = new Schema<ITranslation>(
  {
    entityType: { type: String, required: true, enum: ['character', 'weapon', 'item', 'artifact', 'mob', 'domain'] },
    slug:       { type: String, required: true },
    locale:     { type: String, required: true },
    fields:     { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
)

// One document per (entity, slug, locale) triplet — analogous to a .resx resource key
TranslationSchema.index({ entityType: 1, slug: 1, locale: 1 }, { unique: true })

const Translation: Model<ITranslation> =
  mongoose.models.Translation || mongoose.model<ITranslation>('Translation', TranslationSchema)

export default Translation
