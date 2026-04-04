import type { Metadata } from 'next'
import './globals.css'
import Navbar from '@/components/Navbar/Navbar'
import Footer from '@/components/Footer/Footer'

export const metadata: Metadata = {
  title: {
    template: '%s | Genshin Guide',
    default: 'Genshin Guide — Guia Completo de Genshin Impact',
  },
  description:
    'Guia completo de Genshin Impact: personagens, armas, artefatos, builds e mais. Complete guide for Genshin Impact: characters, weapons, artifacts, builds and more.',
  keywords: ['Genshin Impact', 'guia', 'guide', 'personagens', 'characters', 'builds', 'armas', 'weapons'],
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    alternateLocale: 'en_US',
    siteName: 'Genshin Guide',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <div className="bg-particles" aria-hidden="true" />
        <Navbar />
        <main className="page-content">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
