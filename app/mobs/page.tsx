import { publicData } from '@/lib/publicData'
import type { Metadata } from 'next'
import { connectDB } from '@/lib/db'
import Mob from '@/lib/models/Mob'
import { withAllTranslationsBatch } from '@/lib/i18n'
import { UI } from '@/lib/uiStrings'
import PageHeader from '@/components/PageHeader/PageHeader'
import MobsClient from './MobsClient'


export const dynamic = 'force-static'

export const metadata: Metadata = {
  title: 'Enemies',
  description: 'Complete enemy list for Genshin Impact: bosses, elites, and common enemies.',
}

async function getMobs() {
  try {
    await connectDB()
    const raw = await Mob.find({}).sort({ type: 1, name: 1 }).lean()
    return raw as any[]
  } catch (error) {
    if (process.env.PAGES_EXPORT) throw error
    return []
  }
}

export default async function MobsPage() {
  const rawMobs = await getMobs()
  const withTranslations = await withAllTranslationsBatch(rawMobs, 'mob')
  const mobs = publicData(withTranslations)

  return (
    <div style={{ minHeight: '100vh' }}>
      <PageHeader
        eyebrow="Genshin Impact"
        title={UI.nav_enemies}
        subtitle={UI.enemies_subtitle}
      />
      <div className="container section">
        <MobsClient mobs={mobs} />
      </div>
    </div>
  )
}

