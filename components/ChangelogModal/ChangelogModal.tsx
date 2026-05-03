'use client'

import { useEffect, useState } from 'react'
import { CHANGELOG, LATEST_VERSION, STORAGE_KEY, type ChangelogEntry } from '@/lib/changelog'
import { useLanguage } from '@/lib/LanguageContext'
import { UI } from '@/lib/uiStrings'
import { XIcon } from '@/components/Icons/Icons'
import styles from './ChangelogModal.module.css'

function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map(Number)
  const pb = b.split('.').map(Number)
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0)
    if (diff !== 0) return diff
  }
  return 0
}

function getUnseenEntries(seenVersion: string | null): ChangelogEntry[] {
  if (!seenVersion) return CHANGELOG.slice(0, 3)
  return CHANGELOG.filter(e => compareVersions(e.version, seenVersion) > 0)
}

const TYPE_LABEL_KEY = {
  new:      'changelog_new',
  improved: 'changelog_improved',
  fixed:    'changelog_fixed',
} as const

export default function ChangelogModal() {
  const { t, lang } = useLanguage()
  const [entries, setEntries] = useState<ChangelogEntry[]>([])
  const [open, setOpen] = useState(false)
  const [out, setOut] = useState(false)

  useEffect(() => {
    const seen = localStorage.getItem(STORAGE_KEY)
    if (seen === LATEST_VERSION) return
    const unseen = getUnseenEntries(seen)
    if (!unseen.length) return
    setEntries(unseen)
    const id = setTimeout(() => setOpen(true), 500)
    return () => clearTimeout(id)
  }, [])

  function dismiss() {
    setOut(true)
    setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, LATEST_VERSION)
      setOpen(false)
      setOut(false)
    }, 230)
  }

  if (!open) return null

  return (
    <>
      <div
        className={`${styles.backdrop} ${out ? styles.fadeOut : styles.fadeIn}`}
        onClick={dismiss}
        aria-hidden="true"
      />
      <div className={styles.wrap}>
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="changelog-title"
          className={`${styles.panel} ${out ? styles.slideOut : styles.slideIn}`}
        >
          {/* Header */}
          <div className={styles.header}>
            <div className={styles.headerLeft}>
              <span className={styles.badge}>
                {t(UI.changelog_version)} {LATEST_VERSION}
              </span>
              <h2 id="changelog-title" className={styles.title}>
                {t(UI.changelog_title)}
              </h2>
            </div>
            <button className={styles.closeBtn} onClick={dismiss} aria-label="Close">
              <XIcon size={16} />
            </button>
          </div>

          {/* Body */}
          <div className={styles.body}>
            {entries.map((entry, ei) => (
              <div key={entry.version} className={`${styles.entry} ${ei > 0 ? styles.entryDivider : ''}`}>
                <div className={styles.entryHead}>
                  <span className={styles.entryTitle}>{entry.title[lang]}</span>
                  <span className={styles.entryDate}>{formatDate(entry.date, lang)}</span>
                </div>
                <ul className={styles.changeList}>
                  {entry.changes.map((change, ci) => (
                    <li key={ci} className={styles.changeItem}>
                      <span className={`${styles.changeTag} ${styles[`tag_${change.type}`]}`}>
                        {t(UI[TYPE_LABEL_KEY[change.type]])}
                      </span>
                      <span className={styles.changeText}>{change.text[lang]}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className={styles.footer}>
            <button className={styles.gotItBtn} onClick={dismiss}>
              {t(UI.changelog_got_it)}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

function formatDate(iso: string, lang: string): string {
  const date = new Date(iso + 'T12:00:00Z')
  const locales: Record<string, string> = {
    en: 'en-US', pt: 'pt-BR', ja: 'ja-JP', zh: 'zh-CN',
  }
  return date.toLocaleDateString(locales[lang] ?? 'en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  })
}
