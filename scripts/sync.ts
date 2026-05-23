/**
 * sync.ts — Master data-sync orchestrator.
 *
 * Runs all update scripts in sequence:
 *   1. seed              — upsert all DB data from genshin-db
 *   2. download-images   — download thumbnails → public/images/, update DB paths
 *   3. download-skill-videos — download talent preview videos → public/videos/skills/
 *
 * Flags:
 *   --skip-seed        skip the seed phase
 *   --skip-images      skip the image download phase
 *   --skip-videos      skip the skill video download phase
 *   --force-builds     overwrite character builds even if they already exist
 *   --dry-run          passed through to seed; no writes to DB
 *
 * Usage:
 *   npm run sync
 *   npm run sync -- --skip-videos
 *   npm run sync -- --force-builds
 *   npm run sync -- --skip-seed --skip-videos   (images only)
 */

import { spawnSync } from 'node:child_process'

const argv = process.argv.slice(2)
const has  = (f: string) => argv.includes(f)

const SKIP_SEED    = has('--skip-seed')
const SKIP_IMAGES  = has('--skip-images')
const SKIP_VIDEOS  = has('--skip-videos')
const FORCE_BUILDS = has('--force-builds')
const DRY_RUN      = has('--dry-run')

// ── UI helpers ──────────────────────────────────────────────────────────────

const W = 62
const line = (ch = '═') => ch.repeat(W)

function header(msg: string) {
  console.log(`\n╔${line()}╗`)
  console.log(`║  ${msg.padEnd(W - 2)}║`)
  console.log(`╚${line()}╝`)
}

function section(msg: string) {
  console.log(`\n┌${line('─')}┐`)
  console.log(`│  ${msg.padEnd(W - 2)}│`)
  console.log(`└${line('─')}┘`)
}

function elapsed(ms: number): string {
  const s = Math.round(ms / 1000)
  return s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`
}

// ── Script runner ───────────────────────────────────────────────────────────

function run(script: string, args: string[] = []): void {
  const t0 = Date.now()
  const label = args.length ? `${script} ${args.join(' ')}` : script
  section(label)

  const result = spawnSync('npx', ['tsx', `scripts/${script}`, ...args], {
    stdio:  'inherit',
    cwd:    process.cwd(),
    shell:  true,
  })

  if (result.error) {
    console.error(`\n✗  Failed to spawn: ${result.error.message}`)
    process.exit(1)
  }
  if (result.status !== 0) {
    console.error(`\n✗  ${script} exited with code ${result.status ?? '?'} (${elapsed(Date.now() - t0)})`)
    process.exit(result.status ?? 1)
  }
  console.log(`\n✓  done in ${elapsed(Date.now() - t0)}`)
}

// ── Main ────────────────────────────────────────────────────────────────────

function main() {
  const t0 = Date.now()

  header('Genshin Guide — Data Sync')

  const phases = [
    {
      label:  'Phase 1 · Seed (DB from genshin-db)',
      skip:   SKIP_SEED,
      script: 'seed.ts',
      args:   [
        ...(FORCE_BUILDS ? ['--force-builds'] : []),
        ...(DRY_RUN      ? ['--dry-run']       : []),
      ],
    },
    {
      label:  'Phase 2 · Images (→ public/images/)',
      skip:   SKIP_IMAGES,
      script: 'download-images.ts',
      args:   [],
    },
    {
      label:  'Phase 3 · Skill videos (→ public/videos/skills/)',
      skip:   SKIP_VIDEOS,
      script: 'download-skill-videos.ts',
      args:   [],
    },
  ]

  const ran: string[]     = []
  const skipped: string[] = []

  for (const phase of phases) {
    if (phase.skip) {
      console.log(`\n⊙  Skipping: ${phase.label}`)
      skipped.push(phase.label)
      continue
    }
    console.log(`\n▶  ${phase.label}`)
    run(phase.script, phase.args)
    ran.push(phase.label)
  }

  header(`Sync complete — ${elapsed(Date.now() - t0)}`)
  if (ran.length)     console.log(`  Ran:     ${ran.length} phase(s)`)
  if (skipped.length) console.log(`  Skipped: ${skipped.length} phase(s)  (${skipped.map(s => s.split('·')[0].trim()).join(', ')})`)
  if (DRY_RUN)        console.log('\n  [DRY RUN — no changes were written to DB]')
  console.log()
}

main()
