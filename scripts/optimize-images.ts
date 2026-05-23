/**
 * Optimizes all images in public/ for minimum file size.
 *
 * - Existing WebP  → re-compress with higher effort (effort:6) and tuned quality
 * - PNG/JPG/GIF    → convert to WebP, delete original, update DB paths
 *
 * Only writes when the result is actually smaller than the original.
 * Safe to run multiple times (idempotent).
 *
 * Run: npm run optimize-images
 * Requires: .env.local with MONGODB_URI (only needed if non-WebP files are found)
 */

import * as dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

import * as fs   from 'node:fs'
import * as path from 'node:path'
import sharp     from 'sharp'

const PUBLIC_DIR = path.join(process.cwd(), 'public')

// ── Config ─────────────────────────────────────────────────────────────────

const QUALITY_DEFAULT = 82   // thumbnails / icons
const QUALITY_SPLASH  = 78   // full-art backgrounds (shown at limited CSS size)
const EFFORT          = 6    // 0–6, higher = slower + smaller

// Convert/recompress files with these extensions
const CONVERT_EXTS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.avif', '.tiff', '.bmp'])
const RECOMPRESS_EXTS = new Set(['.webp'])

// ── Walk ───────────────────────────────────────────────────────────────────

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return []
  const results: string[] = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) results.push(...walk(full))
    else results.push(full)
  }
  return results
}

function fmtKB(bytes: number) { return (bytes / 1024).toFixed(0) + ' KB' }
function fmtMB(bytes: number) { return (bytes / 1024 / 1024).toFixed(2) + ' MB' }

function qualityFor(filePath: string): number {
  return filePath.includes('_splash') ? QUALITY_SPLASH : QUALITY_DEFAULT
}

// ── Sharp helpers ──────────────────────────────────────────────────────────

async function toWebp(src: string, dst: string, quality: number): Promise<number | null> {
  try {
    await sharp(src)
      .webp({ quality, effort: EFFORT, smartSubsample: true })
      .toFile(dst)
    return fs.statSync(dst).size
  } catch (e) {
    console.error(`  sharp error on ${path.basename(src)}: ${e}`)
    return null
  }
}

// ── DB path update (only needed when extension changes PNG→WebP etc.) ──────

import type Mongoose from 'mongoose'
let mongoose: typeof Mongoose | null = null
let dbConnected = false

async function ensureDB() {
  if (dbConnected) return
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI not set — required to update DB when non-WebP files are converted')
  if (!mongoose) mongoose = (await import('mongoose')).default
  await mongoose.connect(uri)
  dbConnected = true
  console.log('Connected to MongoDB (needed for path updates)\n')
}

async function updateDbPath(oldLocal: string, newLocal: string) {
  await ensureDB()
  if (!mongoose) return

  const { default: Character } = await import('../lib/models/Character')
  const { default: Weapon }    = await import('../lib/models/Weapon')
  const { default: Artifact }  = await import('../lib/models/Artifact')
  const { default: Item }      = await import('../lib/models/Item')
  const { default: Mob }       = await import('../lib/models/Mob')

  const models: Mongoose.Model<any>[] = [Character, Weapon, Artifact, Item, Mob]
  const stringFields = ['thumbnail', 'splashArt', 'thumbnailAlt', 'splashArtAlt', 'icon', 'constellationBg']

  for (const Model of models) {
    for (const field of stringFields) {
      await Model.updateMany({ [field]: oldLocal }, { $set: { [field]: newLocal } })
    }
  }
}

// ── Main ───────────────────────────────────────────────────────────────────

async function main() {
  const allFiles = walk(PUBLIC_DIR).filter(f => {
    if (path.basename(f).includes('.tmp.')) return false  // skip leftover temp files
    const ext = path.extname(f).toLowerCase()
    return CONVERT_EXTS.has(ext) || RECOMPRESS_EXTS.has(ext)
  })

  console.log(`Found ${allFiles.length} image file(s) in public/\n`)

  let totalBefore = 0
  let totalAfter  = 0
  let skipped     = 0   // result was larger
  let converted   = 0   // non-WebP → WebP
  let recompressed = 0  // WebP → smaller WebP
  let errors      = 0

  for (const file of allFiles) {
    const ext     = path.extname(file).toLowerCase()
    const sizeBefore = fs.statSync(file).size
    totalBefore += sizeBefore

    if (CONVERT_EXTS.has(ext)) {
      // ── Convert non-WebP → WebP ──────────────────────────────────────
      const outPath   = file.replace(/\.[^.]+$/, '.webp')
      const quality   = qualityFor(file)
      const sizeAfter = await toWebp(file, outPath, quality)

      if (sizeAfter === null) {
        errors++; totalAfter += sizeBefore; continue
      }

      if (sizeAfter >= sizeBefore) {
        // WebP ended up larger (rare for photos, can happen for tiny icons)
        fs.unlinkSync(outPath)
        skipped++; totalAfter += sizeBefore
        console.log(`  = ${path.relative(PUBLIC_DIR, file)} — skipped (WebP larger: ${fmtKB(sizeBefore)} → ${fmtKB(sizeAfter)})`)
        continue
      }

      // Update DB so records point to new .webp path
      const oldLocal = '/' + path.relative(PUBLIC_DIR, file).replace(/\\/g, '/')
      const newLocal = '/' + path.relative(PUBLIC_DIR, outPath).replace(/\\/g, '/')
      try { await updateDbPath(oldLocal, newLocal) } catch (e) { console.warn(`  DB update failed: ${e}`) }

      fs.unlinkSync(file)
      totalAfter += sizeAfter
      converted++
      console.log(`  ✓ ${path.relative(PUBLIC_DIR, file)} → .webp  ${fmtKB(sizeBefore)} → ${fmtKB(sizeAfter)} (−${fmtKB(sizeBefore - sizeAfter)})`)

    } else {
      // ── Re-compress existing WebP ─────────────────────────────────────
      const quality = qualityFor(file)
      const tmp     = file + '.tmp.webp'
      const sizeAfter = await toWebp(file, tmp, quality)

      if (sizeAfter === null) {
        errors++; totalAfter += sizeBefore; continue
      }

      if (sizeAfter >= sizeBefore) {
        fs.unlinkSync(tmp)
        skipped++; totalAfter += sizeBefore
        continue
      }

      fs.renameSync(tmp, file)
      totalAfter += sizeAfter
      recompressed++
      const saved = sizeBefore - sizeAfter
      console.log(`  ✓ ${path.relative(PUBLIC_DIR, file)}  ${fmtKB(sizeBefore)} → ${fmtKB(sizeAfter)} (−${fmtKB(saved)})`)
    }
  }

  if (dbConnected && mongoose) await mongoose.disconnect()

  const totalSaved = totalBefore - totalAfter
  console.log('\n' + '─'.repeat(60))
  console.log(`Before:      ${fmtMB(totalBefore)}`)
  console.log(`After:       ${fmtMB(totalAfter)}`)
  console.log(`Saved:       ${fmtMB(totalSaved)} (${totalBefore ? ((totalSaved / totalBefore) * 100).toFixed(1) : 0}%)`)
  console.log(`Converted:   ${converted} (non-WebP → WebP)`)
  console.log(`Recompressed:${recompressed} (WebP → smaller WebP)`)
  console.log(`Skipped:     ${skipped} (already optimal)`)
  if (errors) console.log(`Errors:      ${errors}`)
}

main().catch(e => { console.error(e); process.exit(1) })
