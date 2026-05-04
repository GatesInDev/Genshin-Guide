/**
 * Convert all PNG/JPG images in public/images/ to WebP and update MongoDB paths.
 *
 * Run with:  npx tsx scripts/convert-to-webp.ts
 * Requires .env.local with MONGODB_URI set.
 *
 * Idempotent: .webp files that already exist are skipped.
 * Originals are deleted after successful conversion.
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
import Domain    from '../lib/models/Domain'

const PUBLIC_DIR  = path.join(process.cwd(), 'public')
const IMAGES_ROOT = path.join(PUBLIC_DIR, 'images')
const RASTER_EXTS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.tiff'])

// ── Scan and convert ────────────────────────────────────────────────────────

async function convertFile(src: string): Promise<string | null> {
  const ext  = path.extname(src).toLowerCase()
  if (!RASTER_EXTS.has(ext)) return null

  const dest = src.slice(0, -ext.length) + '.webp'
  if (fs.existsSync(dest)) {
    fs.unlinkSync(src)
    return dest
  }

  try {
    await sharp(src).webp({ quality: 90 }).toFile(dest)
    fs.unlinkSync(src)
    return dest
  } catch (err: any) {
    console.warn(`  WARN could not convert ${path.basename(src)}: ${err.message}`)
    return null
  }
}

function walkDir(dir: string): string[] {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir).flatMap(entry => {
    const full = path.join(dir, entry)
    return fs.statSync(full).isDirectory() ? walkDir(full) : [full]
  })
}

async function convertAll(): Promise<Map<string, string>> {
  const files   = walkDir(IMAGES_ROOT)
  const rasters = files.filter(f => RASTER_EXTS.has(path.extname(f).toLowerCase()))
  const mapping = new Map<string, string>() // old local URL → new local URL

  console.log(`Found ${rasters.length} raster file(s) to convert.`)

  for (const src of rasters) {
    const dest = await convertFile(src)
    if (!dest) continue

    const oldUrl = '/' + path.relative(PUBLIC_DIR, src).replace(/\\/g, '/')
    const newUrl = '/' + path.relative(PUBLIC_DIR, dest).replace(/\\/g, '/')
    mapping.set(oldUrl, newUrl)
    console.log(`  ✓ ${path.basename(src)} → ${path.basename(dest)}`)
  }

  return mapping
}

// ── Update DB ───────────────────────────────────────────────────────────────

type FieldSpec = { model: mongoose.Model<any>; fields: string[] }

const MODELS: FieldSpec[] = [
  { model: Character, fields: ['thumbnail', 'splashArt'] },
  { model: Weapon,    fields: ['thumbnail'] },
  { model: Artifact,  fields: ['thumbnail'] },
  { model: Item,      fields: ['thumbnail'] },
  { model: Mob,       fields: ['thumbnail'] },
  { model: Domain,    fields: ['thumbnail'] },
]

async function updateDB(mapping: Map<string, string>) {
  if (mapping.size === 0) { console.log('No DB updates needed.'); return }

  let total = 0
  for (const { model, fields } of MODELS) {
    for (const field of fields) {
      for (const [oldUrl, newUrl] of mapping) {
        const res = await model.updateMany({ [field]: oldUrl }, { $set: { [field]: newUrl } })
        if (res.modifiedCount > 0) {
          console.log(`  DB: ${model.modelName}.${field} — ${res.modifiedCount} record(s) updated`)
          total += res.modifiedCount
        }
      }
    }
  }
  console.log(`\nDB total: ${total} record(s) updated.`)
}

// ── Main ────────────────────────────────────────────────────────────────────

async function main() {
  const uri = process.env.MONGODB_URI
  if (!uri) { console.error('ERROR: MONGODB_URI not set in .env.local'); process.exit(1) }

  console.log('Connecting to MongoDB...')
  await mongoose.connect(uri)
  console.log('Connected.\n')

  console.log('=== Converting images to WebP ===')
  const mapping = await convertAll()

  console.log('\n=== Updating MongoDB paths ===')
  await updateDB(mapping)

  console.log('\n=== Done ===')
  console.log(`Converted ${mapping.size} file(s). Commit public/images/ to deploy.`)
  await mongoose.disconnect()
}

main().catch(err => { console.error('Conversion failed:', err); process.exit(1) })
