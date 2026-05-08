import type { Metadata } from 'next'
import { connectDB } from '@/lib/db'
import Domain from '@/lib/models/Domain'
import Character from '@/lib/models/Character'
import Item from '@/lib/models/Item'
import { withAllTranslationsBatch } from '@/lib/i18n'
import CalendarClient from './CalendarClient'

export const dynamic = 'force-static'

export const metadata: Metadata = {
  title: 'Calendar — Teyvat Archive',
  description: 'Weekly domain farming schedule and character birthdays for Genshin Impact.',
}

async function getData() {
  await connectDB()

  const [rawDomains, rawBirthdays] = await Promise.all([
    Domain.find({ types: { $in: ['talent', 'weapon_ascension'] } })
      .select('slug name namePt nameJa nameZh types weeklyGroups')
      .lean(),
    Character.find({ birthday: { $exists: true, $ne: '' } })
      .select('slug name namePt nameJa nameZh thumbnail birthday')
      .lean(),
  ])

  const slugs = [...new Set<string>(
    (rawDomains as any[]).flatMap(d =>
      d.weeklyGroups?.flatMap((g: any) => g.drops?.map((dr: any) => dr.itemSlug as string) ?? []) ?? []
    )
  )]

  const rawItems = slugs.length
    ? await Item.find({ slug: { $in: slugs } }).select('slug name namePt nameJa nameZh thumbnail rarity').lean()
    : []

  const [translatedDomains, translatedBirthdays, translatedItems] = await Promise.all([
    withAllTranslationsBatch(rawDomains as any[], 'domain'),
    withAllTranslationsBatch(rawBirthdays as any[], 'character'),
    withAllTranslationsBatch(rawItems as any[], 'item'),
  ])

  const itemMap = Object.fromEntries(
    (translatedItems as any[]).map(i => [i.slug, {
      name: i.name, namePt: i.namePt, nameJa: i.nameJa, nameZh: i.nameZh,
      thumbnail: i.thumbnail, rarity: i.rarity,
    }])
  )

  return {
    domains:      JSON.parse(JSON.stringify(translatedDomains)),
    birthdayChars: JSON.parse(JSON.stringify(translatedBirthdays)),
    itemMap:      JSON.parse(JSON.stringify(itemMap)),
  }
}

export default async function CalendarPage() {
  const data = await getData()
  return <CalendarClient domains={data.domains} birthdayChars={data.birthdayChars} itemMap={data.itemMap} />
}
