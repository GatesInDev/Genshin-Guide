/**
 * import-builds.ts
 * Imports character builds from the Genshin Impact Helper Team's spreadsheet.
 *
 * Run with:  npx tsx scripts/import-builds.ts
 * Requires .env.local with MONGODB_URI set.
 *
 * Flags:
 *   --dry-run   Print what would be updated without writing to DB
 *   --char=NAME Only process a single character (e.g. --char=bennett)
 */

import * as dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

import mongoose from 'mongoose'
import Character from '../lib/models/Character'

// ── Spreadsheet config ────────────────────────────────────────────────────────

const SHEET_BASE =
  'https://docs.google.com/spreadsheets/d/e/' +
  '2PACX-1vRq-sQxkvdbvaJtQAGG6iVz2q2UN9FCKZ8Mkyis87QHFptcOU3ViLh0_PJyMxFSgwJZrd10kbYpQFl1' +
  '/pub?single=true&output=csv&gid='

const SHEETS = [
  { element: 'Pyro',    gid: '954718212'   },
  { element: 'Hydro',   gid: '1354385732'  },
  { element: 'Electro', gid: '408609723'   },
  { element: 'Dendro',  gid: '1468017260'  },
  { element: 'Cryo',    gid: '1169063456'  },
  { element: 'Anemo',   gid: '653464458'   },
  { element: 'Geo',     gid: '1780570478'  },
]

// ── CLI flags ─────────────────────────────────────────────────────────────────

const DRY_RUN  = process.argv.includes('--dry-run')
const CHAR_ARG = process.argv.find(a => a.startsWith('--char='))?.split('=')[1]?.toLowerCase()

// ── Types ─────────────────────────────────────────────────────────────────────

interface ParsedBuild {
  name: string
  priority: number
  starred: boolean
  weapons: string[]
  artifacts: string[]
  mainStats: { sands?: string; goblet?: string; circlet?: string }
  substats: string[]
  talentPriority: string[]
  abilityTips?: string
}

interface ParsedCharacter {
  sheetName: string // as it appears in the spreadsheet (uppercase)
  builds: ParsedBuild[]
  notes: string
}

// ── CSV parser ────────────────────────────────────────────────────────────────

function parseCSV(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++ }
        else inQuotes = false
      } else {
        field += ch
      }
    } else {
      if (ch === '"')       { inQuotes = true }
      else if (ch === ',')  { row.push(field); field = '' }
      else if (ch === '\n') { row.push(field); rows.push(row); row = []; field = '' }
      else if (ch === '\r') { /* skip */ }
      else                  { field += ch }
    }
  }
  if (field || row.length) { row.push(field); rows.push(row) }
  return rows
}

// ── Field parsers ─────────────────────────────────────────────────────────────

/** Strips "1. " / "≈ " prefix and annotation suffixes like "(5✩)", "(5★)", "[R5]", "4 stacks" */
function stripListPrefix(line: string): string {
  return line
    .replace(/^[0-9]+\.\s*/, '')
    .replace(/^[≈~]\s*/, '')
    .replace(/\s*\([^)]*\)\s*(\[.*?\])?\s*\*?\s*$/, '') // any trailing (annotation)
    .replace(/\s*\[[^\]]*\]\s*/g, '')                    // any [bracketed] text
    .replace(/\s+\d+\s+stacks?\b/gi, '')                 // "4 stacks"
    .replace(/\s+r[1-5]\b/gi, '')                        // "R1"–"R5"
    .replace(/[✩★☆]+/g, '')                              // leftover star symbols
    .replace(/\*+$/, '')
    .trim()
}

function parseWeapons(text: string): string[] {
  if (!text) return []
  return text
    .split('\n')
    .map(l => l.trim())
    .filter(l => /^[0-9]+\.|^[≈~]/.test(l))
    .map(stripListPrefix)
    .filter(Boolean)
}

function cleanArtifactPart(part: string): string {
  return part
    .trim()
    .replace(/\s*\(\d+\)\s*.*$/, '')   // "(2)", "(4)" and anything after
    .replace(/\s*\[[^\]]*\]/g, '')      // [bracketed] text
    .replace(/\s+\d+\s*pc\b/gi, '')    // "4pc", "2 pc"
    .replace(/\*+$/, '')
    .trim()
}

/** Returns ALL ranked artifact options.
 *  Each element is either "Set Name" (4pc) or "Set A|Set B" (2+2 pair). */
function parseArtifacts(text: string): string[] {
  if (!text) return []
  const results: string[] = []

  for (const rawLine of text.split('\n')) {
    const line = rawLine.trim()
    if (!/^[0-9]+\./.test(line)) continue

    const content = line.replace(/^[0-9]+\.\s*/, '').trim()

    // 2+2 combo: "Set A (2) / Set B (2) [Choose Two]"
    if (content.includes('/')) {
      const parts = content
        .split('/')
        .map(cleanArtifactPart)
        .filter(name => name && !name.startsWith('+') && name.length > 3)
      if (parts.length >= 2) {
        results.push(parts.slice(0, 2).join('|'))
      }
    } else {
      const name = cleanArtifactPart(content)
      if (name && name.length > 3) results.push(name)
    }
  }

  return results
}

function parseMainStats(text: string): { sands?: string; goblet?: string; circlet?: string } {
  const result: { sands?: string; goblet?: string; circlet?: string } = {}
  for (const line of text.split('\n')) {
    const t = line.trim()
    if (/^Sands/i.test(t))   result.sands   = t.replace(/^Sands\s*[-–]\s*/i,   '').trim()
    if (/^Goblet/i.test(t))  result.goblet  = t.replace(/^Goblet\s*[-–]\s*/i,  '').trim()
    if (/^Circlet/i.test(t)) result.circlet = t.replace(/^Circlet\s*[-–]\s*/i, '').trim()
  }
  return result
}

function parseSubstats(text: string): string[] {
  if (!text) return []
  return text
    .split('\n')
    .map(l => l.trim())
    .filter(l => /^[0-9]+\./.test(l))
    .map(l => l.replace(/^[0-9]+\.\s*/, '').replace(/\*$/, '').trim())
    .filter(Boolean)
}

function parseTalentPriority(text: string): string[] {
  if (!text) return []
  return text
    .split('\n')
    .map(l => l.replace(/^[0-9]+\.\s*/, '').replace(/^[≈~]\s*/, '').replace(/\*.*$/, '').trim())
    .filter(Boolean)
}

function cleanRoleName(role: string): string {
  return role.replace(/\n.*$/, '').replace(/✩/g, '').trim()
}

// ── Sheet parser ──────────────────────────────────────────────────────────────

const SKIP_KEYWORDS = new Set([
  'QUICK JUMP', 'WIP', '4 STAR', '5 STAR', 'ROLE', 'WEAPON',
])

const SKIP_PATTERNS = [
  /^Last Updated/i,
  /^> >/,
  /^The role that/i,
  /^Weapons and Artifacts/i,
]

function isCharacterName(val: string): boolean {
  if (!val) return false
  if (SKIP_KEYWORDS.has(val)) return false
  if (SKIP_PATTERNS.some(p => p.test(val))) return false
  // Character names are uppercase words (may include spaces/apostrophes)
  return /^[A-Z][A-Z' ]+$/.test(val.trim())
}

function parseSheet(csvText: string): ParsedCharacter[] {
  const rows = parseCSV(csvText)
  const result: ParsedCharacter[] = []
  let current: ParsedCharacter | null = null
  let buildIndex = 0

  for (const row of rows) {
    const c1 = (row[1] ?? '').trim()
    const c2 = (row[2] ?? '').trim()
    const c3 = (row[3] ?? '').trim() // weapon
    const c4 = (row[4] ?? '').trim() // artifact
    const c5 = (row[5] ?? '').trim() // main stats
    const c6 = (row[6] ?? '').trim() // substats
    const c7 = (row[7] ?? '').trim() // talent priority
    const c8 = (row[8] ?? '').trim() // ability tips

    // Notes row
    if (c1 === 'NOTES') {
      if (current) current.notes = c2
      continue
    }

    // Character name row
    if (isCharacterName(c1)) {
      if (current) result.push(current)
      current = { sheetName: c1, builds: [], notes: '' }
      buildIndex = 0
      continue
    }

    // Build row: c1 empty, c2 has role, c3 has weapons
    if (!c1 && c2 && c2 !== 'ROLE' && c3) {
      if (!current) continue
      const starred = c2.includes('✩')
      current.builds.push({
        name:           cleanRoleName(c2),
        priority:       buildIndex++,
        starred,
        weapons:        parseWeapons(c3),
        artifacts:      parseArtifacts(c4),
        mainStats:      parseMainStats(c5),
        substats:       parseSubstats(c6),
        talentPriority: parseTalentPriority(c7),
        abilityTips:    c8 || undefined,
      })
    }
  }

  if (current) result.push(current)
  return result
}

// ── DB helpers ────────────────────────────────────────────────────────────────

function toMongoBuilds(parsed: ParsedCharacter) {
  return parsed.builds.map((b, i) => ({
    name:     b.name,
    priority: b.priority,
    artifacts: b.artifacts,
    weapons:   b.weapons,
    mainStats: b.mainStats,
    substats:  b.substats,
    talentPriority: b.talentPriority,
    notes: i === 0 && parsed.notes ? parsed.notes : (b.abilityTips ?? undefined),
  }))
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  await mongoose.connect(process.env.MONGODB_URI!)
  console.log('Connected to MongoDB')

  let totalUpdated = 0
  let totalSkipped = 0
  const notFound: string[] = []

  for (const sheet of SHEETS) {
    console.log(`\n── ${sheet.element} ──`)
    const res  = await fetch(SHEET_BASE + sheet.gid)
    const csv  = await res.text()
    const chars = parseSheet(csv)

    for (const parsed of chars) {
      const name = parsed.sheetName.toLowerCase()

      if (CHAR_ARG && name !== CHAR_ARG && !name.includes(CHAR_ARG)) continue
      if (!parsed.builds.length) continue

      // Find matching DB record (case-insensitive)
      const dbChar = await Character.findOne({
        name: { $regex: new RegExp(`^${parsed.sheetName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }
      })

      if (!dbChar) {
        console.log(`  ⚠  Not in DB: ${parsed.sheetName}`)
        notFound.push(parsed.sheetName)
        totalSkipped++
        continue
      }

      const builds = toMongoBuilds(parsed)
      console.log(`  ✓  ${dbChar.name} — ${builds.length} build(s): ${builds.map(b => b.name).join(', ')}`)

      if (!DRY_RUN) {
        await Character.updateOne({ _id: dbChar._id }, { $set: { builds } })
      }
      totalUpdated++
    }
  }

  console.log(`\n${'─'.repeat(50)}`)
  console.log(`Updated : ${totalUpdated}`)
  console.log(`Skipped : ${totalSkipped}`)
  if (notFound.length) {
    console.log(`Not in DB: ${notFound.join(', ')}`)
  }
  if (DRY_RUN) console.log('\n[DRY RUN — no changes written]')

  await mongoose.disconnect()
}

main().catch(err => { console.error(err); process.exit(1) })
