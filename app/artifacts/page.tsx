import { publicData } from '@/lib/publicData'
import type { Metadata } from 'next'
import { connectDB } from '@/lib/db'
import Artifact from '@/lib/models/Artifact'
import { withAllTranslationsBatch } from '@/lib/i18n'
import { UI } from '@/lib/uiStrings'
import PageHeader from '@/components/PageHeader/PageHeader'
import ArtifactsClient from './ArtifactsClient'


export const dynamic = 'force-static'

export const metadata: Metadata = {
  title: 'Artifacts',
  description: 'Complete artifact set list for Genshin Impact with 2-piece and 4-piece bonuses.',
}

async function getArtifacts() {
  try {
    await connectDB()
    const artifacts = await Artifact.find({}).sort({ name: 1 }).lean()
    return artifacts as any[]
  } catch (error) {
    if (process.env.PAGES_EXPORT) throw error
    return []
  }
}

export default async function ArtifactsPage() {
  const rawArtifacts = await getArtifacts()
  const withTranslations = await withAllTranslationsBatch(rawArtifacts, 'artifact')
  const artifacts = publicData(withTranslations)

  return (
    <div style={{ minHeight: '100vh' }}>
      <PageHeader
        eyebrow="Genshin Impact"
        title={UI.nav_artifacts}
        subtitle={UI.artifacts_subtitle}
      />
      <div className="container section">
        <ArtifactsClient artifacts={artifacts} />
      </div>
    </div>
  )
}

