/**
 * Normalizes weapon names stored in character builds so they match the
 * actual weapon names in the weapons collection.
 *
 * Run: node scripts/fix-build-weapon-names.mjs [--apply]
 * Without --apply it only prints the proposed changes (dry-run).
 */
import mongoose from 'mongoose'
import { readFileSync } from 'fs'

const DRY_RUN = !process.argv.includes('--apply')
if (DRY_RUN) console.log('DRY-RUN mode — pass --apply to write changes\n')

const env = readFileSync('.env.local', 'utf8')
const uri = env.match(/MONGODB_URI=(.+)/)?.[1]?.trim()
await mongoose.connect(uri)

const allWeapons = await mongoose.connection.collection('weapons')
  .find({}, { projection: { name: 1, slug: 1 } }).toArray()

const byName = new Map(allWeapons.map(w => [w.name.toLowerCase(), w.name]))
const bySlug = new Map(allWeapons.map(w => [w.slug, w.name]))

// Normalise for fuzzy comparison: lower, uniform apostrophes/quotes/hyphens
const norm = (s) => s
  .toLowerCase()
  .replace(/[""]/g, '')            // strip decorative quote characters
  .replace(/[''`]/g, "'")          // uniform apostrophe
  .replace(/[-–—\s]+/g, ' ')       // hyphens & em-dashes → space
  .replace(/[!?.,;:]+$/, '')       // strip trailing punctuation
  .replace(/\s*\([^)]*\)\s*$/, '') // strip trailing (refinement) annotations
  .trim()

// Pre-build normalised lookup for fast fuzzy matching
const normToWeapon = new Map(allWeapons.map(w => [norm(w.name), w.name]))

function resolve(raw) {
  if (!raw) return null

  // Exact match (case-insensitive)
  const exact = byName.get(raw.toLowerCase())
  if (exact) return raw === exact ? null : exact

  // Slug match
  if (bySlug.has(raw)) return null

  // Fuzzy: normalise the input and look up
  const key = norm(raw)
  const fuzzy = normToWeapon.get(key)
  if (fuzzy) return raw === fuzzy ? null : fuzzy

  // Strip trailing annotations and retry
  const stripped = raw.replace(/\s*\([^)]*\)\s*$/, '').trim()
  if (stripped !== raw) {
    const strippedExact = byName.get(stripped.toLowerCase())
    if (strippedExact) return strippedExact
    const strippedFuzzy = normToWeapon.get(norm(stripped))
    if (strippedFuzzy) return strippedFuzzy
  }

  return null  // no match found
}

// Scan all character builds
const chars = await mongoose.connection.collection('characters')
  .find({ 'builds.0': { $exists: true } }, { projection: { name: 1, builds: 1 } })
  .toArray()

let totalFixes = 0
const ops = []

for (const char of chars) {
  let changed = false
  const newBuilds = (char.builds ?? []).map(build => {
    const newWeapons = (build.weapons ?? []).map(w => {
      const fixed = resolve(w)
      if (fixed) {
        console.log(`  ${char.name}: "${w}"  →  "${fixed}"`)
        totalFixes++
        changed = true
        return fixed
      }
      return w
    })
    return { ...build, weapons: newWeapons }
  })
  if (changed) ops.push({ id: char._id, builds: newBuilds })
}

// Print remaining unmatched names for manual review
const allUsed = new Set()
for (const char of chars) {
  for (const build of char.builds ?? []) {
    for (const w of build.weapons ?? []) { if (w) allUsed.add(w) }
  }
}
const stillUnmatched = [...allUsed].filter(w => !byName.has(w.toLowerCase()) && !bySlug.has(w) && !resolve(w))
if (stillUnmatched.length) {
  console.log(`\n⚠ Still unmatched (manual fix needed in admin):\n${stillUnmatched.map(w => `  • "${w}"`).join('\n')}`)
}

console.log(`\n${totalFixes} fixes across ${ops.length} characters`)

if (!DRY_RUN && ops.length > 0) {
  for (const op of ops) {
    await mongoose.connection.collection('characters').updateOne(
      { _id: op.id },
      { $set: { builds: op.builds } }
    )
  }
  console.log('✓ Applied to MongoDB')
} else if (DRY_RUN) {
  console.log('\nRun with --apply to write changes.')
}

await mongoose.disconnect()
