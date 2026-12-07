import { publicData } from '@/lib/publicData'
import type { Metadata } from 'next'
import { connectDB } from '@/lib/db'
import Item from '@/lib/models/Item'
import Mob from '@/lib/models/Mob'
import { withAllTranslationsBatch } from '@/lib/i18n'
import { UI } from '@/lib/uiStrings'
import PageHeader from '@/components/PageHeader/PageHeader'
import ItemsClient from './ItemsClient'
import styles from './items.module.css'


export const dynamic = 'force-static'

export const metadata: Metadata = {
  title: 'Items',
  description: 'Complete materials list for Genshin Impact — ascension, talent, and exploration materials.',
}

async function getData() {
  try {
    await connectDB()
    const [rawItems, mobs] = await Promise.all([
      Item.find({}).sort({ rarity: -1, name: 1 }).lean(),
      Mob.find({}).select('slug name thumbnail type').lean(),
    ])
    const withTranslations = await withAllTranslationsBatch(rawItems as any[], 'item')
    const mobMap = Object.fromEntries(mobs.map((m: any) => [m.slug, m]))
    return {
      items:  publicData(withTranslations),
      mobMap: publicData(mobMap),
    }
  } catch (error) {
    if (process.env.PAGES_EXPORT) throw error
    return { items: [], mobMap: {} }
  }
}

export default async function ItemsPage() {
  const { items, mobMap } = await getData()

  return (
    <div className={styles.page}>
      <PageHeader
        eyebrow="Genshin Impact"
        title={UI.item_back}
        subtitle={UI.items_subtitle}
      />
      <div className="container section">
        <ItemsClient items={items} mobMap={mobMap} />
      </div>
    </div>
  )
}

