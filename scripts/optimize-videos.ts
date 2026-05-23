/**
 * Converts skill preview videos in public/videos/ from MP4/GIF → WebM (VP9).
 * The wiki MP4s are very high-bitrate; VP9 CRF 35 typically saves 85-92%.
 * Updates MongoDB talent.videoUrl fields after each successful conversion.
 *
 * Uses the bundled ffmpeg-static binary — no system install required.
 *
 * Run: npm run optimize-videos
 * Requires: .env.local with MONGODB_URI
 *
 * Idempotent: already-converted files (existing .webm sibling) are skipped.
 */

import * as dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

import * as fs   from 'node:fs'
import * as path from 'node:path'
import { spawnSync } from 'node:child_process'
import mongoose  from 'mongoose'
// eslint-disable-next-line @typescript-eslint/no-require-imports
const ffmpegBin: string = require('ffmpeg-static')
import Character from '../lib/models/Character'

const PUBLIC_DIR = path.join(process.cwd(), 'public')
const VIDEO_DIR  = path.join(PUBLIC_DIR, 'videos', 'skills')

// ── Conversion ─────────────────────────────────────────────────────────────

/** VP9 WebM, CRF 35, max 720 px wide, no audio. */
function toWebm(input: string, output: string): boolean {
  const r = spawnSync(ffmpegBin, [
    '-y', '-i', input,
    '-c:v', 'libvpx-vp9', '-crf', '35', '-b:v', '0',
    '-vf', "scale='if(gt(iw,720),720,iw)':-2",
    '-an',
    '-deadline', 'good', '-cpu-used', '4',
    output,
  ], { stdio: 'pipe', timeout: 600_000 })

  if (r.status !== 0) {
    const msg = r.stderr?.toString().split('\n').filter(Boolean).slice(-3).join('\n    ')
    console.error(`\n    [ffmpeg] ${msg}`)
    return false
  }
  return true
}

// ── File walk ──────────────────────────────────────────────────────────────

const CONVERT_EXTS = new Set(['.mp4', '.gif'])

function walkVideos(dir: string): string[] {
  if (!fs.existsSync(dir)) return []
  const results: string[] = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) results.push(...walkVideos(full))
    else if (CONVERT_EXTS.has(path.extname(entry.name).toLowerCase())) results.push(full)
  }
  return results
}

// ── DB update ──────────────────────────────────────────────────────────────

async function updateVideoUrl(oldLocal: string, newLocal: string) {
  const chars = await Character.find(
    { $or: [{ 'talents.videoUrl': oldLocal }, { 'variants.talents.videoUrl': oldLocal }] },
    'slug talents variants',
  ).lean()
  for (const char of chars) {
    const updates: Record<string, string> = {}
    ;(char.talents ?? []).forEach((t: any, i: number) => {
      if (t.videoUrl === oldLocal) updates[`talents.${i}.videoUrl`] = newLocal
    })
    ;(char.variants ?? []).forEach((v: any, vi: number) => {
      ;(v.talents ?? []).forEach((t: any, ti: number) => {
        if (t.videoUrl === oldLocal) updates[`variants.${vi}.talents.${ti}.videoUrl`] = newLocal
      })
    })
    if (Object.keys(updates).length) {
      await Character.updateOne({ slug: char.slug }, { $set: updates })
    }
  }
}

// ── Helpers ────────────────────────────────────────────────────────────────

const fmtMB = (b: number) => (b / 1024 / 1024).toFixed(2) + ' MB'
const fmtKB = (b: number) => (b / 1024).toFixed(0) + ' KB'
const pct   = (after: number, before: number) =>
  before ? ((1 - after / before) * 100).toFixed(0) + '%' : '—'

// ── Main ───────────────────────────────────────────────────────────────────

async function main() {
  const uri = process.env.MONGODB_URI
  if (!uri) { console.error('MONGODB_URI not set in .env.local'); process.exit(1) }
  await mongoose.connect(uri)
  console.log('Connected to MongoDB')
  console.log(`ffmpeg: ${ffmpegBin}`)
  console.log('Scanning', VIDEO_DIR, '…\n')

  const videos = walkVideos(VIDEO_DIR)
  if (!videos.length) {
    console.log('No MP4/GIF files found — nothing to do.')
    await mongoose.disconnect(); return
  }
  console.log(`Found ${videos.length} video(s)\n`)

  let totalBefore = 0, totalAfter = 0
  let converted = 0, skipped = 0, errors = 0

  for (let i = 0; i < videos.length; i++) {
    const file       = videos[i]
    const rel        = path.relative(PUBLIC_DIR, file)
    const sizeBefore = fs.statSync(file).size
    totalBefore += sizeBefore

    const outPath = file.replace(/\.[^.]+$/, '.webm')
    const outRel  = path.relative(PUBLIC_DIR, outPath)

    // Already converted — just tally the webm size
    if (fs.existsSync(outPath)) {
      totalAfter += fs.statSync(outPath).size
      skipped++
      continue
    }

    process.stdout.write(`[${i + 1}/${videos.length}] ${rel} (${fmtKB(sizeBefore)}) … `)

    const ok = toWebm(file, outPath)

    if (!ok || !fs.existsSync(outPath)) {
      if (fs.existsSync(outPath)) fs.unlinkSync(outPath)
      process.stdout.write('✗\n')
      errors++; totalAfter += sizeBefore
      continue
    }

    const sizeAfter = fs.statSync(outPath).size

    if (sizeAfter >= sizeBefore) {
      fs.unlinkSync(outPath)
      process.stdout.write('= kept (WebM not smaller)\n')
      skipped++; totalAfter += sizeBefore
      continue
    }

    // Update DB: .mp4 → .webm
    const oldLocal = '/' + rel.replace(/\\/g, '/')
    const newLocal = '/' + outRel.replace(/\\/g, '/')
    await updateVideoUrl(oldLocal, newLocal)

    fs.unlinkSync(file)
    converted++
    totalAfter += sizeAfter
    process.stdout.write(`✓ ${fmtKB(sizeAfter)} (−${pct(sizeAfter, sizeBefore)})\n`)
  }

  await mongoose.disconnect()

  const saved = totalBefore - totalAfter
  console.log('\n' + '─'.repeat(60))
  console.log(`Before:     ${fmtMB(totalBefore)}`)
  console.log(`After:      ${fmtMB(totalAfter)}`)
  console.log(`Saved:      ${fmtMB(saved)} (−${pct(totalAfter, totalBefore)})`)
  console.log(`Converted:  ${converted}`)
  console.log(`Skipped:    ${skipped}  (already WebM or not compressible)`)
  if (errors) console.log(`Errors:     ${errors}`)
}

main().catch(e => { console.error(e); process.exit(1) })
