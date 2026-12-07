import { publicData } from '@/lib/publicData'
import type { Metadata } from 'next'
import { connectDB } from '@/lib/db'
import Domain from '@/lib/models/Domain'
import { withAllTranslationsBatch } from '@/lib/i18n'
import { UI } from '@/lib/uiStrings'
import PageHeader from '@/components/PageHeader/PageHeader'
import DomainsClient from './DomainsClient'


export const dynamic = 'force-static'

export const metadata: Metadata = {
  title: 'Domains',
  description: 'All Genshin Impact domains with phases, AR requirements and rewards.',
}

async function getDomains() {
  try {
    await connectDB()
    const raw = await Domain.find({}).sort({ name: 1 }).lean()
    return raw as any[]
  } catch (error) {
    if (process.env.PAGES_EXPORT) throw error
    return []
  }
}

export default async function DomainsPage() {
  const rawDomains = await getDomains()
  const withTranslations = await withAllTranslationsBatch(rawDomains, 'domain')
  const domains = publicData(withTranslations)

  return (
    <div style={{ minHeight: '100vh' }}>
      <PageHeader
        eyebrow="Genshin Impact"
        title={UI.nav_domains}
        subtitle={UI.domains_subtitle}
      />
      <div className="container section">
        <DomainsClient domains={domains} />
      </div>
    </div>
  )
}

