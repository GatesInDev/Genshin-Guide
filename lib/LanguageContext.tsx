'use client'

import React, { createContext, useContext, useState, ReactNode } from 'react'

type Lang = 'pt' | 'en'

interface LanguageContextValue {
  lang: Lang
  setLang: (lang: Lang) => void
  t: (pt: string | undefined, en: string | undefined) => string
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'pt',
  setLang: () => {},
  t: (pt, en) => pt ?? en ?? '',
})

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('pt')

  const t = (pt: string | undefined, en: string | undefined): string => {
    if (lang === 'pt') return pt ?? en ?? ''
    return en ?? pt ?? ''
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
