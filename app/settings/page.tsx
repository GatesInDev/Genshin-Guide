import type { Metadata } from 'next'
import { UI } from '@/lib/uiStrings'
import SettingsClient from './SettingsClient'
import PageHeader from '@/components/PageHeader/PageHeader'

export const metadata: Metadata = {
  title: 'Settings',
  description: 'Teyvat Archive settings — server, timezone and preferences.',
}

export default function SettingsPage() {
  return (
    <div style={{ minHeight: '100vh' }}>
      <PageHeader
        eyebrow="Teyvat Archive"
        title={UI.nav_settings}
        subtitle={UI.settings_subtitle}
      />
      <div className="container section">
        <SettingsClient />
      </div>
    </div>
  )
}
