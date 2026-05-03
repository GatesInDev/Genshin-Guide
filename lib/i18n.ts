import { connectDB } from './db'
import Translation, { EntityType } from './models/Translation'

const ALL_LOCALES = ['pt', 'ja', 'zh'] as const

/**
 * Merges an entity's base (English) fields with translated fields for the given locale.
 *
 * The Translation document stores fields using the `*Pt` naming convention
 * (e.g. `{ namePt: "Hu Tao", descriptionPt: "..." }`). Merging them onto the entity
 * allows Client Components to read both `entity.name` (EN) and `entity.namePt` (PT)
 * and pick the right one with `t(namePt, name)` from `LanguageContext`.
 *
 * Falls back to the entity unchanged when:
 * - `locale` is `'en'` or empty
 * - No translation document exists for this entity + locale
 *
 * @example
 * // Server Component
 * const raw = await Character.findOne({ slug }).lean()
 * const ch  = await withTranslation(raw, 'character', 'pt')
 * // ch now has both `ch.name` (EN) and `ch.namePt` (PT) populated
 */
export async function withTranslation<T extends { slug: string }>(
  entity: T,
  entityType: EntityType,
  locale: string
): Promise<T> {
  if (!locale || locale === 'en') return entity
  await connectDB()
  const t = await Translation.findOne({ entityType, slug: entity.slug, locale }).lean()
  if (!t?.fields || Object.keys(t.fields).length === 0) return entity
  return { ...entity, ...t.fields }
}

/**
 * Returns the raw `fields` object stored for a given entity + locale combination.
 * Returns an empty object when no translation exists.
 *
 * Useful in the Admin Panel to pre-populate translation form fields.
 */
export async function getTranslationFields(
  entityType: EntityType,
  slug: string,
  locale: string
): Promise<Record<string, any>> {
  await connectDB()
  const t = await Translation.findOne({ entityType, slug, locale }).lean()
  return t?.fields ?? {}
}

/**
 * Creates or updates (upserts) a translation document for the given entity + locale.
 *
 * `fields` should follow the `*Pt` naming convention so they merge cleanly via
 * `withTranslation` without overwriting the base English fields.
 *
 * @example
 * await upsertTranslation('character', 'hu-tao', 'pt', {
 *   namePt: 'Hu Tao',
 *   descriptionPt: 'Guardiã do Consultório Wangsheng...',
 * })
 */
/**
 * Fetches all locale translations (pt, ja, zh) for an entity in one DB query
 * and merges them onto the entity. The merged object will contain fields like
 * `namePt`, `nameJa`, `nameZh`, `descriptionPt`, etc.
 *
 * Use this in Server Components to provide all locale fields to Client Components.
 */
export async function withAllTranslations<T extends { slug: string }>(
  entity: T,
  entityType: EntityType
): Promise<T> {
  await connectDB()
  const docs = await Translation.find({
    entityType,
    slug: entity.slug,
    locale: { $in: ALL_LOCALES },
  }).lean()
  if (!docs.length) return entity
  let result = { ...entity }
  for (const doc of docs) {
    if (doc.fields && Object.keys(doc.fields).length > 0) {
      result = { ...result, ...doc.fields }
    }
  }
  return result
}

/**
 * Batch-fetch translations for a list of entities (single DB query).
 * Merges locale fields onto each entity in-place.
 */
export async function withAllTranslationsBatch<T extends { slug: string }>(
  entities: T[],
  entityType: EntityType
): Promise<T[]> {
  if (!entities.length) return entities
  await connectDB()
  const slugs = entities.map(e => e.slug)
  const docs = await Translation.find({
    entityType,
    slug: { $in: slugs },
    locale: { $in: ALL_LOCALES },
  }).lean()

  if (!docs.length) return entities

  const transMap: Record<string, Record<string, any>> = {}
  for (const doc of docs) {
    if (doc.fields && Object.keys(doc.fields).length > 0) {
      transMap[doc.slug] = { ...(transMap[doc.slug] ?? {}), ...doc.fields }
    }
  }

  return entities.map(e => transMap[e.slug] ? { ...e, ...transMap[e.slug] } : e)
}

export async function upsertTranslation(
  entityType: EntityType,
  slug: string,
  locale: string,
  fields: Record<string, any>
) {
  await connectDB()
  return Translation.findOneAndUpdate(
    { entityType, slug, locale },
    { $set: { fields } },
    { upsert: true, new: true }
  )
}
