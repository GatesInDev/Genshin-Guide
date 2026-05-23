'use client'

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'

export interface ConsentState {
  decided: boolean
  analytics: boolean
  decidedAt?: string
}

export const CONSENT_KEY = 'teyvat-consent-v1'

const DEFAULT_STATE: ConsentState = { decided: false, analytics: false }

interface ConsentContextValue {
  consent: ConsentState
  acceptAll: () => void
  acceptNecessary: () => void
  resetConsent: () => void
}

const ConsentContext = createContext<ConsentContextValue>({
  consent: DEFAULT_STATE,
  acceptAll: () => {},
  acceptNecessary: () => {},
  resetConsent: () => {},
})

export function ConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsentState] = useState<ConsentState>(DEFAULT_STATE)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CONSENT_KEY)
      if (raw) setConsentState(JSON.parse(raw) as ConsentState)
    } catch {}
  }, [])

  function save(state: ConsentState) {
    setConsentState(state)
    try { localStorage.setItem(CONSENT_KEY, JSON.stringify(state)) } catch {}
  }

  const acceptAll = useCallback(
    () => save({ decided: true, analytics: true,  decidedAt: new Date().toISOString() }),
    []
  )
  const acceptNecessary = useCallback(
    () => save({ decided: true, analytics: false, decidedAt: new Date().toISOString() }),
    []
  )
  const resetConsent = useCallback(() => {
    try { localStorage.removeItem(CONSENT_KEY) } catch {}
    setConsentState(DEFAULT_STATE)
  }, [])

  return (
    <ConsentContext.Provider value={{ consent, acceptAll, acceptNecessary, resetConsent }}>
      {children}
    </ConsentContext.Provider>
  )
}

export function useConsent() {
  return useContext(ConsentContext)
}
