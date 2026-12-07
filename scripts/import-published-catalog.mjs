// Overlay the edited catalog on the freshly seeded, disposable build database.
// Match by public identifiers so new upstream records survive the import.
import mongoose from 'mongoose'

const sourceUri = process.env.CATALOG_SOURCE_URI
if (!sourceUri) throw new Error('Configure CATALOG_SOURCE_URI with read access to the current catalog')
const source = await mongoose.createConnection(sourceUri).asPromise()
const target = await mongoose.createConnection('mongodb://127.0.0.1:27017/pages_build').asPromise()
try {
  for (const name of ['characters', 'items', 'weapons', 'artifacts', 'mobs', 'domains', 'translations']) {
    const from = source.collection(name)
    let count = 0
    let batch = []
    for await (const { _id, ...document } of from.find({})) {
      const filter = name === 'translations'
        ? { slug: document.slug, locale: document.locale, entityType: document.entityType }
        : { slug: document.slug }
      batch.push({ replaceOne: { filter, replacement: document, upsert: true } })
      count++
      if (batch.length === 200) {
        await target.collection(name).bulkWrite(batch)
        batch = []
      }
    }
    if (batch.length) await target.collection(name).bulkWrite(batch)
    if (!count && name !== 'translations') throw new Error(`Empty source collection: ${name}`)
    console.log(`Imported ${count} ${name}`)
  }
} finally {
  await Promise.all([source.close(), target.close()])
}
