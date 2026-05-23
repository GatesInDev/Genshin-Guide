import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar/Navbar'
import Footer from '@/components/Footer/Footer'
import NavigationProgress from '@/components/NavigationProgress/NavigationProgress'
import { LanguageProvider } from '@/lib/LanguageContext'
import { SettingsProvider } from '@/lib/SettingsContext'
import { ConsentProvider } from '@/lib/ConsentContext'
import ChangelogModal from '@/components/ChangelogModal/ChangelogModal'
import ConsentBanner from '@/components/ConsentBanner/ConsentBanner'
import AnalyticsLoader from '@/components/AnalyticsLoader'
import ContextMenu from '@/components/ContextMenu/ContextMenu'

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
})

const SITE_URL = process.env.NEXTAUTH_URL ?? 'https://teyvat.vitoraltmann.dev'

const SITE_DESC =
  'Complete fan guide for Genshin Impact: characters, builds, weapons, artifacts, tier list and more. Multilingual — EN, PT, JA, ZH.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    template: '%s | Teyvat Archive',
    default: 'Teyvat Archive — Complete Genshin Impact Guide',
  },
  description: SITE_DESC,
  keywords: [
    'Genshin Impact', 'guide', 'fan guide', 'characters', 'builds',
    'weapons', 'artifacts', 'tier list', 'ascension', 'Teyvat', 'HoYoverse',
  ],
  authors: [{ name: 'GatesInDev' }],
  creator: 'GatesInDev',
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  verification: { google: 'ZUmdfg207Tt25RBq716lPKQ8OOqaU2eJSXI2eEKyjRQ' },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'Teyvat Archive',
    title: 'Teyvat Archive — Complete Genshin Impact Guide',
    description: SITE_DESC,
    url: SITE_URL,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Teyvat Archive — Complete Genshin Impact Guide',
    description: SITE_DESC,
    creator: '@GatesInDev',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} data-scroll-behavior="smooth">
      <body>
        <ConsentProvider>
          <LanguageProvider>
            <SettingsProvider>
              <NavigationProgress />
              <Navbar />
              <main>{children}</main>
              <Footer />
              <ChangelogModal />
              <ConsentBanner />
              <AnalyticsLoader />
              <ContextMenu />
            </SettingsProvider>
          </LanguageProvider>
        </ConsentProvider>
      </body>
    </html>
  )
}
