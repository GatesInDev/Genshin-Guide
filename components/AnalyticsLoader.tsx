'use client'

import { Analytics } from '@vercel/analytics/react'
import { useConsent } from '@/lib/ConsentContext'

export default function AnalyticsLoader() {
  const { consent } = useConsent()
  return consent.analytics ? <Analytics /> : null
}
