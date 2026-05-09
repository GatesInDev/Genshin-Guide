'use client'

import { Suspense, useEffect, useRef, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import styles from './NavigationProgress.module.css'

function Bar() {
  const pathname    = usePathname()
  const searchParams = useSearchParams()

  const [visible, setVisible] = useState(false)
  const [width,   setWidth]   = useState(0)
  const [fading,  setFading]  = useState(false)

  const prevKey    = useRef<string | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const timerRef    = useRef<ReturnType<typeof setTimeout>  | null>(null)

  function clear() {
    if (intervalRef.current) clearInterval(intervalRef.current)
    if (timerRef.current)    clearTimeout(timerRef.current)
  }

  function startProgress() {
    clear()
    setFading(false)
    setVisible(true)
    setWidth(18)
    intervalRef.current = setInterval(() => {
      setWidth(w => {
        if (w >= 82) { clearInterval(intervalRef.current!); return w }
        return w + Math.random() * 10
      })
    }, 350)
  }

  function completeProgress() {
    clear()
    setWidth(100)
    setFading(true)
    timerRef.current = setTimeout(() => {
      setVisible(false)
      setFading(false)
      setWidth(0)
    }, 380)
  }

  // Detect navigation end
  useEffect(() => {
    const key = pathname + '?' + searchParams.toString()
    if (prevKey.current !== null && key !== prevKey.current) {
      completeProgress()
    }
    prevKey.current = key
  }, [pathname, searchParams])

  // Detect navigation start via link clicks
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (e.defaultPrevented) return
      const anchor = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href]')
      if (!anchor) return
      const href = anchor.getAttribute('href') ?? ''
      if (
        href.startsWith('http') || href.startsWith('//') ||
        href.startsWith('#')    || href.startsWith('mailto:') || href.startsWith('tel:')
      ) return
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
      startProgress()
    }
    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [])

  if (!visible) return null

  return (
    <div
      className={styles.bar}
      style={{ width: `${width}%`, opacity: fading ? 0 : 1 }}
    />
  )
}

export default function NavigationProgress() {
  return (
    <Suspense>
      <Bar />
    </Suspense>
  )
}
