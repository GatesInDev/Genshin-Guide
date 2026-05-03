'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import type { LangMap } from './uiStrings'

export const UTC_SERVERS: { offset: number; label: LangMap }[] = [
  { offset: -5, label: { en: 'Americas (UTC−5)',  pt: 'Américas (UTC−5)',  ja: 'アメリカ (UTC−5)',    zh: '美洲 (UTC−5)'   } },
  { offset:  1, label: { en: 'Europe (UTC+1)',     pt: 'Europa (UTC+1)',     ja: 'ヨーロッパ (UTC+1)', zh: '欧洲 (UTC+1)'   } },
  { offset:  8, label: { en: 'Asia / TW (UTC+8)', pt: 'Ásia / TW (UTC+8)', ja: 'アジア / TW (UTC+8)',zh: '亚服/台服 (UTC+8)' } },
]

interface SettingsContextValue {
  utcOffset: number
  setUtcOffset: (offset: number) => void
}

const SettingsContext = createContext<SettingsContextValue>({
  utcOffset: -5,
  setUtcOffset: () => {},
})

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [utcOffset, setUtcOffsetState] = useState(-5)

  useEffect(() => {
    const stored = localStorage.getItem('genshin-utc')
    if (stored != null) setUtcOffsetState(Number(stored))
  }, [])

  function setUtcOffset(offset: number) {
    setUtcOffsetState(offset)
    localStorage.setItem('genshin-utc', String(offset))
  }

  return (
    <SettingsContext.Provider value={{ utcOffset, setUtcOffset }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  return useContext(SettingsContext)
}
