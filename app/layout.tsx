import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar/Navbar'
import Footer from '@/components/Footer/Footer'
import NavigationProgress from '@/components/NavigationProgress/NavigationProgress'
import { LanguageProvider } from '@/lib/LanguageContext'
import { SettingsProvider } from '@/lib/SettingsContext'
import ChangelogModal from '@/components/ChangelogModal/ChangelogModal'

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    template: '%s | Teyvat Archive',
    default: 'Teyvat Archive — Complete Genshin Impact Guide',
  },
  description: 'Complete guide for Genshin Impact: characters, weapons, artifacts, builds and more.',
  keywords: ['Genshin Impact', 'guide', 'characters', 'builds', 'weapons', 'artifacts'],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'Teyvat Archive',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body>
        <LanguageProvider>
          <SettingsProvider>
            <NavigationProgress />
            <Navbar />
            <main style={{ paddingTop: 'var(--navbar-height)' }}>{children}</main>
            <Footer />
            <ChangelogModal />
          </SettingsProvider>
        </LanguageProvider>
      </body>
    </html>
  )
}
