'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import type { LangMap } from './uiStrings'

export type Lang = 'en' | 'pt' | 'ja' | 'zh'

export const LANGUAGES: { code: Lang; labelNative: string; labelEn: string }[] = [
  { code: 'en', labelNative: 'English',   labelEn: 'English'    },
  { code: 'pt', labelNative: 'Português', labelEn: 'Portuguese' },
  { code: 'ja', labelNative: '日本語',    labelEn: 'Japanese'   },
  { code: 'zh', labelNative: '中文',      labelEn: 'Chinese'    },
]

interface LanguageContextValue {
  lang: Lang
  setLang: (lang: Lang) => void
  /** Translate a string.
   *  - New style: pass a LangMap object → t(UI.some_key)
   *  - Legacy style: t(ptString, enString, jaString?, zhString?)
   */
  t: (ptOrMap: string | undefined | LangMap, en?: string, ja?: string, zh?: string) => string
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  t: (_pt, en) => en ?? '',
})

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en')

  useEffect(() => {
    const stored = localStorage.getItem('genshin-lang') as Lang | null
    if (stored && LANGUAGES.some(l => l.code === stored)) setLangState(stored)
  }, [])

  function setLang(l: Lang) {
    setLangState(l)
    localStorage.setItem('genshin-lang', l)
  }

  function t(ptOrMap: string | undefined | LangMap, en?: string, ja?: string, zh?: string): string {
    // Object form: t(UI.some_key)
    if (ptOrMap !== null && typeof ptOrMap === 'object') {
      const map = ptOrMap as LangMap
      return map[lang] ?? map.en ?? map.pt ?? ''
    }
    // Legacy positional form: t(ptStr, enStr, jaStr?, zhStr?)
    const pt = ptOrMap as string | undefined
    if (lang === 'pt') return pt ?? en ?? ''
    if (lang === 'ja') return ja ?? en ?? pt ?? ''
    if (lang === 'zh') return zh ?? en ?? pt ?? ''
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
