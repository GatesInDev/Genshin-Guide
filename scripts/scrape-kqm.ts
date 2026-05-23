/**
 * scrape-kqm.ts — Links Keqing Mains guide URLs to characters in the DB.
 *
 * Derives the KQM URL from each character slug, verifies it returns HTTP 200,
 * extracts theorycrafter credits, and saves { source, sourceUrl, authors } into
 * buildGuide. No page content is stored — the drawer embeds the live page.
 *
 * Usage:
 *   npx tsx scripts/scrape-kqm.ts --all               # all characters in DB
 *   npx tsx scripts/scrape-kqm.ts --char=hu-tao       # single character
 *   npx tsx scripts/scrape-kqm.ts --char=hu-tao --url=https://keqingmains.com/hu-tao/
 *   npx tsx scripts/scrape-kqm.ts --all --dry-run     # preview, no DB writes
 *   npx tsx scripts/scrape-kqm.ts --all --force       # overwrite existing entries
 */

import * as dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

import * as cheerio from 'cheerio'
import mongoose from 'mongoose'
import Character from '../lib/models/Character'

// ── CLI flags ─────────────────────────────────────────────────────────────────

const argv     = process.argv.slice(2)
const has      = (f: string) => argv.includes(f)
const get      = (prefix: string) => argv.find(a => a.startsWith(prefix))?.split('=').slice(1).join('=')

const CHAR_SLUG = get('--char=')
const URL_OVR   = get('--url=')
const ALL       = has('--all')
const DRY_RUN   = has('--dry-run')
const FORCE     = has('--force')

if (!CHAR_SLUG && !ALL) {
  console.error('Usage: npx tsx scripts/scrape-kqm.ts --char=<slug>|--all [--url=<url>] [--dry-run] [--force]')
  process.exit(1)
}

// ── KQM slug overrides (our DB slug → KQM URL path segment) ──────────────────

const KQM_SLUG: Record<string, string> = {
  'raiden-shogun':      'raiden',
  'yae-miko':           'yae',
  'arataki-itto':       'itto',
  'kaedehara-kazuha':   'kazuha',
  'kamisato-ayaka':     'ayaka',
  'kamisato-ayato':     'ayato',
  'sangonomiya-kokomi': 'kokomi',
  'shikanoin-heizou':   'heizou',
  'kujou-sara':         'sara',
  'kuki-shinobu':       'shinobu',
  'wanderer':           'wanderer',
  'alhaitham':          'alhaitham',
  'neuvillette':        'neuvillette',
  'furina':             'furina',
  'arlecchino':         'arlecchino',
  'clorinde':           'clorinde',
  'mavuika':            'mavuika',
}

const deriveUrl = (slug: string) =>
  `https://keqingmains.com/${KQM_SLUG[slug] ?? slug}/`

// ── Fetch helpers ─────────────────────────────────────────────────────────────

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml',
}

async function checkUrl(url: string): Promise<{ ok: boolean; status: number }> {
  try {
    const res = await fetch(url, { method: 'HEAD', headers: HEADERS })
    return { ok: res.ok, status: res.status }
  } catch {
    return { ok: false, status: 0 }
  }
}

/** Fetch just enough HTML to extract the author line without downloading the full page. */
async function extractAuthors(url: string): Promise<string[]> {
  try {
    const res = await fetch(url, { headers: HEADERS })
    if (!res.ok) return []

    // Stream only the first ~32 KB — enough to find the credits section
    const reader = res.body?.getReader()
    if (!reader) return []
    let html = ''
    while (html.length < 32_000) {
      const { done, value } = await reader.read()
      if (done) break
      html += new TextDecoder().decode(value)
    }
    reader.cancel()

    const $ = cheerio.load(html)
    const text = $('body').text()

    // "Authors: name1, name2 and name3"
    const m = text.match(/Authors?:\s*([^\n]{3,120})/i)
    if (!m) return []

    return m[1]
      .split(/,| and /i)
      .map(s => s.trim())
      .filter(s => s.length > 1 && s.length < 60)
  } catch {
    return []
  }
}

// ── UI helpers ────────────────────────────────────────────────────────────────

const W = 56
const pad = (s: string) => s.padEnd(W)

function statusBadge(ok: boolean, status: number) {
  if (ok)         return '✓'
  if (status === 404) return '✗ 404'
  if (status === 0)   return '✗ err'
  return `✗ ${status}`
}

// ── Process one character ─────────────────────────────────────────────────────

interface Result {
  slug: string
  name: string
  url: string
  ok: boolean
  status: number
  authors: string[]
  skipped: boolean
  reason?: string
}

async function processChar(
  slug: string,
  name: string,
  existingGuide: any,
  urlOverride?: string,
): Promise<Result> {
  const url = urlOverride ?? deriveUrl(slug)

  if (existingGuide?.sourceUrl && !FORCE) {
    return { slug, name, url: existingGuide.sourceUrl, ok: true, status: 200, authors: existingGuide.authors ?? [], skipped: true, reason: 'already set' }
  }

  const { ok, status } = await checkUrl(url)
  if (!ok) {
    return { slug, name, url, ok: false, status, authors: [], skipped: false }
  }

  const authors = await extractAuthors(url)
  return { slug, name, url, ok: true, status, authors, skipped: false }
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  await mongoose.connect(process.env.MONGODB_URI!)

  let targets: { slug: string; name: string; buildGuide: any }[]

  if (ALL) {
    const docs = await Character.find({}, { slug: 1, name: 1, buildGuide: 1 }).lean()
    targets = docs.map(d => ({ slug: d.slug, name: d.name, buildGuide: d.buildGuide }))
  } else {
    const doc = await Character.findOne({ slug: CHAR_SLUG }, { slug: 1, name: 1, buildGuide: 1 }).lean()
    if (!doc) { console.error(`  ✗  "${CHAR_SLUG}" not found in DB`); process.exit(1) }
    targets = [{ slug: doc.slug, name: doc.name, buildGuide: doc.buildGuide }]
  }

  console.log(`\n  Characters : ${targets.length}`)
  console.log(`  Mode       : ${DRY_RUN ? 'dry-run' : 'live'}${FORCE ? ' + force' : ''}\n`)
  console.log(`  ${'Character'.padEnd(24)} ${'Status'.padEnd(8)} ${'URL'}`)
  console.log('  ' + '─'.repeat(W + 20))

  const results: Result[] = []

  for (const { slug, name, buildGuide } of targets) {
    const result = await processChar(slug, name, buildGuide, slug === CHAR_SLUG ? URL_OVR : undefined)
    results.push(result)

    const badge   = result.skipped ? '⊙ skip' : statusBadge(result.ok, result.status)
    const authors = result.authors.length ? ` (${result.authors.join(', ')})` : ''
    console.log(`  ${name.padEnd(24)} ${badge.padEnd(8)} ${result.url}${authors}`)

    if (!result.ok || result.skipped || DRY_RUN) continue

    await Character.updateOne(
      { slug },
      { $set: {
        'buildGuide.source':    'Keqing Mains',
        'buildGuide.sourceUrl': result.url,
        'buildGuide.authors':   result.authors,
        // Clear any previously stored content — drawer uses the live page now
        'buildGuide.content':   undefined,
        'buildGuide.contentPt': undefined,
        'buildGuide.contentJa': undefined,
        'buildGuide.contentZh': undefined,
      }}
    )
  }

  // ── Summary ───────────────────────────────────────────────────────────────
  const linked  = results.filter(r => r.ok && !r.skipped)
  const skipped = results.filter(r => r.skipped)
  const failed  = results.filter(r => !r.ok && !r.skipped)

  console.log('\n  ' + '─'.repeat(W + 20))
  if (linked.length)  console.log(`  Linked  : ${linked.length}`)
  if (skipped.length) console.log(`  Skipped : ${skipped.length} (already set — use --force to overwrite)`)
  if (failed.length) {
    console.log(`  Failed  : ${failed.length}`)
    console.log('  Not found:')
    failed.forEach(r => console.log(`    • ${r.name} → ${r.url}`))
    console.log('\n  Tip: supply the correct URL with --char=<slug> --url=<url>')
  }
  if (DRY_RUN) console.log('\n  [DRY RUN — nothing written to DB]')
  console.log()

  await mongoose.disconnect()
}

main().catch(err => { console.error('\n  Error:', err.message); process.exit(1) })
