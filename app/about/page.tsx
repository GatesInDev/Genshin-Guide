import type { Metadata } from 'next'
import AboutClient from './AboutClient'

export const metadata: Metadata = {
  title: 'About',
  description: 'About Teyvat Archive — a fan project created by GatesInDev and Stouwlnia.',
}

export default function AboutPage() {
  return <AboutClient />
}
