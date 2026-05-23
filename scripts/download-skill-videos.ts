/**
 * Downloads skill preview videos from the Genshin Impact Fandom wiki and
 * updates MongoDB with local video URLs.
 *
 * Source: https://genshin-impact.fandom.com (MediaWiki API)
 * Files follow the pattern: {TalentName}_Preview.mp4  (colons removed, spaces → _)
 *
 * Run: npm run download-skill-videos
 * Requires: .env.local with MONGODB_URI set.
 * Videos are saved as MP4 — run "npm run optimize-videos" afterwards to convert to WebM.
 */

import * as dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

import * as fs   from 'node:fs'
import * as path from 'node:path'
import { spawnSync } from 'node:child_process'
// eslint-disable-next-line @typescript-eslint/no-require-imports
const ffmpegBin: string | null = (() => { try { return require('ffmpeg-static') } catch { return null } })()
import mongoose  from 'mongoose'
import Character from '../lib/models/Character'

const WIKI_API  = 'https://genshin-impact.fandom.com/api.php'
const PUBLIC    = path.join(process.cwd(), 'public')
const VIDEO_DIR = path.join(PUBLIC, 'videos', 'skills')
const HEADERS   = { 'User-Agent': 'GenshinGuide/1.0 (educational fan project)' }
const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms))

// ── ffmpeg ─────────────────────────────────────────────────────────────────

const FFMPEG = ffmpegBin !== null

function toWebm(src: string, dst: string): boolean {
  if (!ffmpegBin) return false
  const r = spawnSync(ffmpegBin, [
    '-y', '-i', src,
    '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '35', '-an',
    '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2',
    dst,
  ], { stdio: 'pipe', timeout: 120_000 })
  return r.status === 0
}

// ── Wiki API ───────────────────────────────────────────────────────────────

async function wikiGet(params: Record<string, string>): Promise<any> {
  const qs  = new URLSearchParams({ ...params, format: 'json', origin: '*' })
  const url = `${WIKI_API}?${qs}`
  let res: Response
  try {
    res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(20_000) })
  } catch (e) {
    throw new Error(`Wiki API fetch failed: ${e}\n  URL: ${url}`)
  }
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new Error(`Wiki API HTTP ${res.status}\n  URL: ${url}\n  Body: ${body.slice(0, 200)}`)
  }
  let json: any
  try {
    json = await res.json()
  } catch (e) {
    throw new Error(`Wiki API JSON parse error: ${e}\n  URL: ${url}`)
  }
  if (json?.error) {
    throw new Error(`Wiki API error: ${JSON.stringify(json.error)}\n  URL: ${url}`)
  }
  return json
}

/** All image/video filenames referenced by a parsed wiki page (follows templates). */
async function getPageFiles(wikiTitle: string): Promise<string[]> {
  const files: string[] = []
  let cont: string | undefined

  do {
    const params: Record<string, string> = {
      action: 'parse', page: wikiTitle, prop: 'images',
    }
    if (cont) params.imcontinue = cont

    const data  = await wikiGet(params)
    const imgs: string[] = data?.parse?.images ?? []
    files.push(...imgs)
    cont = data?.continue?.imcontinue
    if (cont) await sleep(200)
  } while (cont)

  return files
}

/** Batch-fetch direct CDN URLs for a list of filenames (no "File:" prefix). */
async function getFileUrls(names: string[]): Promise<Record<string, string>> {
  const result: Record<string, string> = {}
  for (let i = 0; i < names.length; i += 50) {
    const batch  = names.slice(i, i + 50)
    const titles = batch.map(n => `File:${n}`).join('|')
    const data   = await wikiGet({ action: 'query', titles, prop: 'imageinfo', iiprop: 'url' })

    // MediaWiki normalises titles (underscores ↔ spaces). Build a reverse map
    // so we can match the returned page title back to our original filename.
    const normRevMap: Record<string, string> = {}
    for (const n of data?.query?.normalized ?? []) {
      // n.from = "File:Foo_Bar.mp4", n.to = "File:Foo Bar.mp4"
      const origName = (n.from as string).replace(/^File:/i, '')
      normRevMap[n.to as string] = origName
    }

    for (const page of Object.values(data?.query?.pages ?? {}) as any[]) {
      const pageTitle = page?.title as string ?? ''
      const origName  = normRevMap[pageTitle] ?? pageTitle.replace(/^File:/i, '')
      const url       = page?.imageinfo?.[0]?.url as string | undefined

      if ('missing' in page) {
        console.error(`    [wiki: file not found] ${pageTitle}`)
        continue
      }
      if (!url) {
        console.error(`    [wiki: no imageinfo URL] ${pageTitle} — raw page: ${JSON.stringify(page).slice(0, 200)}`)
        continue
      }

      // Store under both the original name and the wiki-normalised name so
      // either key can hit when we look up in processCharacter.
      result[origName] = url
      const normName = pageTitle.replace(/^File:/i, '')
      if (normName !== origName) result[normName] = url
    }

    if (i + 50 < names.length) await sleep(300)
  }
  return result
}

// ── Name normalisation ─────────────────────────────────────────────────────

/** "Kamisato Art: Senho" → "Kamisato_Art_Senho" (matches wiki file naming) */
function normTalentName(name: string): string {
  return name
    .replace(/\s+-\s+/g, ' ')              // "Foo - Bar" → "Foo Bar" (not "Foo_-_Bar")
    .replace(/[!?/\\]/g, '')               // ! ? / \ that wiki drops
    .replace(/[:\x27\u2018\u2019\u201C\u201D",]/g, '')  // colons, straight/curly apostrophes + quotes, commas
    .replace(/\s+/g, '_')
    .trim()
}

/** Pick the best preview video for a talent type from the page's file list. */
function pickVideo(
  normName: string,
  files: string[],
  type: 'Normal' | 'Skill' | 'Burst',
): string | null {
  // All preview MP4s whose filename starts with the normalised talent name
  const candidates = files.filter(
    f => f.startsWith(normName) && f.toLowerCase().endsWith('_preview.mp4'),
  )
  if (!candidates.length) return null

  // Exact simple match: "{normName}_Preview.mp4"
  const exact = candidates.find(f => f === `${normName}_Preview.mp4`)
  if (exact) return exact

  // Normal attack: prefer the "_Normal_Preview.mp4" sub-variant
  if (type === 'Normal') {
    const normal = candidates.find(f => f === `${normName}_Normal_Preview.mp4`)
    if (normal) return normal
  }

  // Fallback: shortest filename (most general clip)
  return [...candidates].sort((a, b) => a.length - b.length)[0]
}

// ── Download ───────────────────────────────────────────────────────────────

async function downloadBuf(url: string): Promise<Buffer | null> {
  let res: Response
  try {
    res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(60_000) })
  } catch (e) {
    console.error(`    [fetch error] ${url}\n    ${e}`)
    return null
  }
  if (!res.ok) {
    console.error(`    [HTTP ${res.status}] ${url}`)
    return null
  }
  const ct = res.headers.get('content-type') ?? ''
  if (ct.startsWith('text/html')) {
    console.error(`    [HTML response — likely error page] ${url}  Content-Type: ${ct}`)
    return null
  }
  let buf: Buffer
  try {
    buf = Buffer.from(await res.arrayBuffer())
  } catch (e) {
    console.error(`    [read body error] ${url}\n    ${e}`)
    return null
  }
  if (buf.length <= 4096) {
    console.error(`    [too small: ${buf.length} bytes] ${url}`)
    return null
  }
  return buf
}

// ── Main ───────────────────────────────────────────────────────────────────

const ACTIVE_TYPES = ['Normal', 'Skill', 'Burst'] as const
type ActiveType = typeof ACTIVE_TYPES[number]

/**
 * Download/convert videos for one set of talents. Used for regular characters
 * and for each Traveler element variant.
 */
async function processTalentSet(
  slug: string,
  label: string,
  talents: any[],
  wikiTitle: string,
  dirPath: string,
  dbPrefix: string,    // e.g. "talents" or "variants.2.talents"
): Promise<number> {
  // Skip if all output files already exist on disk in any supported format
  const needed: ActiveType[] = ACTIVE_TYPES.filter(type => {
    const talent = talents.find((t: any) => t.type === type)
    if (!talent) return false
    return !fs.existsSync(path.join(dirPath, `${type}.webm`))
        && !fs.existsSync(path.join(dirPath, `${type}.mp4`))
  })

  // Sync DB for files already on disk but with missing/stale videoUrl
  const syncUpdates: Record<string, string> = {}
  for (const type of ACTIVE_TYPES) {
    const talent = talents.find((t: any) => t.type === type)
    if (!talent) continue
    const relDir   = path.relative(PUBLIC, dirPath).replace(/\\/g, '/')
    const webmPath = path.join(dirPath, `${type}.webm`)
    const mp4Path  = path.join(dirPath, `${type}.mp4`)
    const existExt = fs.existsSync(webmPath) ? 'webm' : fs.existsSync(mp4Path) ? 'mp4' : null
    if (existExt) {
      const expected = `/${relDir}/${type}.${existExt}`
      if (talent.videoUrl !== expected) {
        const idx = talents.findIndex((t: any) => t.type === type)
        if (idx >= 0) syncUpdates[`${dbPrefix}.${idx}.videoUrl`] = expected
      }
    }
  }
  if (Object.keys(syncUpdates).length) {
    await Character.updateOne({ slug }, { $set: syncUpdates })
    console.log(`  ↺ ${label} — synced ${Object.keys(syncUpdates).length} DB URL(s)`)
  }

  if (!needed.length) return 0

  console.log(`\n▶ ${label} — need: ${needed.join(', ')}`)

  let pageFiles: string[]
  try {
    pageFiles = await getPageFiles(wikiTitle)
    await sleep(400)
  } catch (e) {
    console.log(`  ✗ Could not fetch wiki page "${wikiTitle}": ${e}`)
    return 0
  }

  const previewMp4s = pageFiles.filter(f => f.toLowerCase().endsWith('_preview.mp4'))
  if (!previewMp4s.length) {
    console.log(`  ✗ No *_Preview.mp4 files found on wiki page`)
    return 0
  }

  const neededFiles: string[] = []
  const fileForType: Record<string, string> = {}

  for (const type of needed) {
    const talent = talents.find((t: any) => t.type === type)
    if (!talent?.name) continue
    const normName = normTalentName(talent.name)
    const file = pickVideo(normName, previewMp4s, type)
    if (file) {
      fileForType[type] = file
      if (!neededFiles.includes(file)) neededFiles.push(file)
    } else {
      console.log(`  ✗ ${type}: no preview matched for "${talent.name}" (norm: "${normName}")`)
    }
  }

  if (!neededFiles.length) return 0

  console.log(`  Resolving CDN URLs for: ${neededFiles.join(', ')}`)
  const urlMap = await getFileUrls(neededFiles)
  console.log(`  URL map keys: ${Object.keys(urlMap).join(', ') || '(empty)'}`)
  await sleep(300)

  fs.mkdirSync(dirPath, { recursive: true })
  const relDir   = path.relative(PUBLIC, dirPath).replace(/\\/g, '/')
  const updates: Record<string, string> = {}
  let saved = 0

  for (const type of needed) {
    const file = fileForType[type]
    if (!file) continue
    const cdnUrl = urlMap[file]
    if (!cdnUrl) { console.log(`  ✗ ${type}: no CDN URL for "${file}"`); continue }

    process.stdout.write(`  ↓ ${type}: ${file} … `)

    const buf = await downloadBuf(cdnUrl)
    if (!buf) { process.stdout.write('✗ (download failed)\n'); continue }

    let localUrl: string

    if (FFMPEG) {
      const tmpPath = path.join(dirPath, `${type}.tmp.mp4`)
      const outPath = path.join(dirPath, `${type}.webm`)
      fs.writeFileSync(tmpPath, buf)
      if (toWebm(tmpPath, outPath)) {
        fs.unlinkSync(tmpPath)
        localUrl = `/${relDir}/${type}.webm`
        console.log(`✓ WebM (${(fs.statSync(outPath).size / 1024).toFixed(0)} KB)`)
      } else {
        fs.unlinkSync(tmpPath)
        const mp4Path = path.join(dirPath, `${type}.mp4`)
        fs.writeFileSync(mp4Path, buf)
        localUrl = `/${relDir}/${type}.mp4`
        console.log(`✓ MP4 (ffmpeg failed, ${(buf.length / 1024).toFixed(0)} KB)`)
      }
    } else {
      const outPath = path.join(dirPath, `${type}.mp4`)
      fs.writeFileSync(outPath, buf)
      localUrl = `/${relDir}/${type}.mp4`
      console.log(`✓ MP4 (${(buf.length / 1024).toFixed(0)} KB)`)
    }

    const idx = talents.findIndex((t: any) => t.type === type)
    if (idx >= 0) { updates[`${dbPrefix}.${idx}.videoUrl`] = localUrl; saved++ }
  }

  if (Object.keys(updates).length) {
    await Character.updateOne({ slug }, { $set: updates })
  }
  return saved
}

async function processCharacter(char: any): Promise<number> {
  // Traveler: process each element variant separately
  if ((char.variants ?? []).length > 0) {
    let total = 0
    for (let vi = 0; vi < char.variants.length; vi++) {
      const variant = char.variants[vi]
      const element = variant.element as string
      const dirPath = path.join(VIDEO_DIR, char.slug, element.toLowerCase())
      total += await processTalentSet(
        char.slug,
        `Traveler (${element})`,
        variant.talents ?? [],
        'Traveler',
        dirPath,
        `variants.${vi}.talents`,
      )
      await sleep(500)
    }
    return total
  }

  // Regular character
  const wikiTitle = (char.name as string).replace(/ /g, '_')
  const dirPath   = path.join(VIDEO_DIR, char.slug)
  return processTalentSet(char.slug, char.name, char.talents ?? [], wikiTitle, dirPath, 'talents')
}

async function main() {
  const uri = process.env.MONGODB_URI
  if (!uri) { console.error('MONGODB_URI not set in .env.local'); process.exit(1) }

  await mongoose.connect(uri)
  console.log('Connected to MongoDB')
  if (!FFMPEG) console.warn('⚠  ffmpeg-static not available — videos will be saved as MP4\n   Run "npm run optimize-videos" afterwards to convert to WebM')
  console.log()

  fs.mkdirSync(VIDEO_DIR, { recursive: true })

  const chars = await Character.find({}, 'slug name talents variants').lean()
  console.log(`Processing ${chars.length} characters…`)

  let total = 0
  for (const char of chars) {
    try {
      total += await processCharacter(char)
    } catch (e) {
      console.error(`  ERROR ${char.slug}: ${e}`)
    }
    await sleep(300)
  }

  await mongoose.disconnect()
  console.log(`\nDone — ${total} talent video(s) downloaded/registered`)
}

main().catch(e => { console.error(e); process.exit(1) })
