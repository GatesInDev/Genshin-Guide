/**
 * Download all external image URLs from MongoDB into public/images/ and
 * update every DB record to use the local path.
 *
 * Run with:  npx tsx scripts/download-images.ts
 * Requires .env.local with MONGODB_URI set.
 *
 * Idempotent: already-local paths are skipped; existing files are not re-downloaded.
 */

import * as dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

import * as fs   from 'node:fs'
import * as path from 'node:path'
import mongoose  from 'mongoose'
import sharp     from 'sharp'

import Character from '../lib/models/Character'
import Weapon    from '../lib/models/Weapon'
import Artifact  from '../lib/models/Artifact'
import Item      from '../lib/models/Item'
import Mob       from '../lib/models/Mob'

const PUBLIC_DIR = path.join(process.cwd(), 'public')

// ── Fallback CDN lists ─────────────────────────────────────────────────────
// Monster icons (UI_MonsterIcon_*) are in a /monster/ subdirectory on yatta.
// Regular icons (UI_ItemIcon_*, UI_EquipIcon_*, etc.) are at the root /assets/UI/.

const FALLBACK_CDNS_ITEM: string[] = [
  'https://gi.yatta.moe/assets/UI',
  'https://api.ambr.top/assets/UI',
  'https://res.cloudinary.com/genshin/image/upload/sprites',
]

const FALLBACK_CDNS_MONSTER: string[] = [
  'https://gi.yatta.moe/assets/UI/monster',
  'https://res.cloudinary.com/genshin/image/upload/sprites',
  'https://enka.network/ui',
]

// ── Helpers ────────────────────────────────────────────────────────────────

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
}

function isExternal(url: string | undefined): url is string {
  return !!url && (url.startsWith('http://') || url.startsWith('https://'))
}

function extFromUrl(url: string): string {
  try {
    const pathname = new URL(url).pathname
    const ext = path.extname(pathname)
    return ext || '.png'
  } catch {
    return '.png'
  }
}

function buildFallbackUrls(primaryUrl: string): string[] {
  try {
    const filename = path.basename(new URL(primaryUrl).pathname)
    const name     = path.basename(filename, path.extname(filename))
    const bases    = name.startsWith('UI_MonsterIcon_') ? FALLBACK_CDNS_MONSTER : FALLBACK_CDNS_ITEM
    return bases
      .map(base => `${base}/${filename}`)
      .filter(url => url !== primaryUrl)  // don't retry the same URL
  } catch {
    return []
  }
}

async function fetchOnce(url: string, dest: string): Promise<boolean> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(15_000) })
    if (!res.ok) {
      console.warn(`    WARN ${res.status} ${url}`)
      return false
    }
    const buf = Buffer.from(await res.arrayBuffer())
    // Convert to WebP on the fly
    await sharp(buf).webp({ quality: 90 }).toFile(dest)
    return true
  } catch (err: any) {
    console.warn(`    ERR  ${url}: ${err.message}`)
    return false
  }
}

async function downloadFile(url: string, dest: string): Promise<boolean> {
  if (await fetchOnce(url, dest)) return true

  for (const fallback of buildFallbackUrls(url)) {
    console.log(`    Trying fallback: ${fallback}`)
    if (await fetchOnce(fallback, dest)) {
      console.log(`    OK (fallback)`)
      return true
    }
  }

  console.warn(`    FAILED all sources for: ${path.basename(new URL(url).pathname)}`)
  return false
}

// ── Generic downloader ─────────────────────────────────────────────────────

interface FieldSpec {
  field: string          // DB field name (e.g. "thumbnail", "splashArt")
  suffix?: string        // file suffix besides slug (e.g. "_splash")
}

async function processCollection(
  label: string,
  Model: mongoose.Model<any>,
  subdir: string,
  fields: FieldSpec[]
) {
  console.log(`\n── ${label} ──`)
  const dir = path.join(PUBLIC_DIR, 'images', subdir)
  ensureDir(dir)

  const selectFields = fields.map(f => f.field).join(' ')
  const docs: any[] = await Model.find({}).select(`slug ${selectFields}`).lean()

  let downloaded = 0, alreadyLocal = 0, failed = 0

  for (const doc of docs) {
    for (const { field, suffix = '' } of fields) {
      const url = doc[field]
      if (!isExternal(url)) { alreadyLocal++; continue }

      const filename = `${doc.slug}${suffix}.webp`
      const dest     = path.join(dir, filename)
      const localUrl = `/images/${subdir}/${filename}`

      if (!fs.existsSync(dest)) {
        const ok = await downloadFile(url, dest)
        if (!ok) { failed++; continue }
        downloaded++
      }

      // Always sync DB to local path (handles "file exists but DB still external")
      await Model.updateOne({ slug: doc.slug }, { $set: { [field]: localUrl } })
    }
  }

  const total = docs.length
  console.log(`  ${total} docs — ${downloaded} downloaded, ${alreadyLocal} already local, ${failed} failed`)
}

// ── Static icons (not in DB) ───────────────────────────────────────────────
// (Mora was previously here; it's now a DB item downloaded via processCollection)

async function downloadStaticIcons() {
  console.log('\n── Static icons — none to download ──')
}

// ── Main ───────────────────────────────────────────────────────────────────

async function main() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    console.error('ERROR: MONGODB_URI not set in .env.local')
    process.exit(1)
  }

  console.log('Connecting to MongoDB...')
  await mongoose.connect(uri)
  console.log('Connected.\n')
  console.log('Starting image downloads...')
  console.log('(Files are saved to public/images/ and paths updated in DB)')

  await processCollection('Characters', Character, 'characters', [
    { field: 'thumbnail' },
    { field: 'splashArt', suffix: '_splash' },
  ])

  await processCollection('Weapons', Weapon, 'weapons', [
    { field: 'thumbnail' },
  ])

  await processCollection('Artifacts', Artifact, 'artifacts', [
    { field: 'thumbnail' },
  ])

  await processCollection('Items / Materials', Item, 'items', [
    { field: 'thumbnail' },
  ])

  await processCollection('Mobs / Enemies', Mob, 'mobs', [
    { field: 'thumbnail' },
  ])

  await downloadStaticIcons()

  console.log('\n=== Done. All images are now in public/ ===')
  console.log('Commit public/images/ and public/icons/ to deploy on GitHub Pages.')
  await mongoose.disconnect()
}

main().catch(err => {
  console.error('Download failed:', err)
  process.exit(1)
})
