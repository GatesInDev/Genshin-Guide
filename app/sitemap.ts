import type { MetadataRoute } from 'next'
import {
  getCachedCharacterSlugs,
  getCachedWeaponSlugs,
  getCachedItemSlugs,
  getCachedArtifactSlugs,
  getCachedMobSlugs,
  getCachedDomainSlugs,
} from '@/lib/cachedQueries'

export const dynamic = 'force-static'

const BASE = process.env.NEXTAUTH_URL ?? 'https://teyvat.vitoraltmann.dev'

const STATIC: MetadataRoute.Sitemap = [
  { url: BASE,                priority: 1.0,  changeFrequency: 'weekly' },
  { url: `${BASE}/characters`, priority: 0.9, changeFrequency: 'weekly' },
  { url: `${BASE}/weapons`,    priority: 0.8, changeFrequency: 'weekly' },
  { url: `${BASE}/artifacts`,  priority: 0.8, changeFrequency: 'weekly' },
  { url: `${BASE}/items`,      priority: 0.7, changeFrequency: 'weekly' },
  { url: `${BASE}/domains`,    priority: 0.7, changeFrequency: 'weekly' },
  { url: `${BASE}/mobs`,       priority: 0.7, changeFrequency: 'weekly' },
  { url: `${BASE}/tier-list`,  priority: 0.8, changeFrequency: 'weekly' },
  { url: `${BASE}/calendar`,   priority: 0.6, changeFrequency: 'daily'  },
  { url: `${BASE}/about`,      priority: 0.4, changeFrequency: 'monthly' },
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let chars: string[] = [], weapons: string[] = [], items: string[] = [],
      artifacts: string[] = [], mobs: string[] = [], domains: string[] = []
  try {
    ;[chars, weapons, items, artifacts, mobs, domains] = await Promise.all([
      getCachedCharacterSlugs(),
      getCachedWeaponSlugs(),
      getCachedItemSlugs(),
      getCachedArtifactSlugs(),
      getCachedMobSlugs(),
      getCachedDomainSlugs(),
    ])
  } catch (error) {
    if (process.env.PAGES_EXPORT) throw error
    console.warn('[sitemap] could not reach MongoDB — returning static-only sitemap')
  }

  const entries = (prefix: string, slugs: string[], priority: number): MetadataRoute.Sitemap =>
    slugs.map(slug => ({
      url: `${BASE}/${prefix}/${slug}`,
      priority,
      changeFrequency: 'weekly' as const,
    }))

  return [
    ...STATIC,
    ...entries('characters', chars,    0.85),
    ...entries('weapons',    weapons,  0.7),
    ...entries('items',      items,    0.6),
    ...entries('artifacts',  artifacts, 0.65),
    ...entries('mobs',       mobs,     0.6),
    ...entries('domains',    domains,  0.65),
  ]
}

