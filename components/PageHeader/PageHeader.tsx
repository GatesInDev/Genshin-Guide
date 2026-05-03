'use client'

import { useLanguage } from '@/lib/LanguageContext'
import type { LangMap } from '@/lib/uiStrings'
import styles from './PageHeader.module.css'

interface Props {
  eyebrow?: string
  title: LangMap
  subtitle?: LangMap
}

export default function PageHeader({ eyebrow, title, subtitle }: Props) {
  const { t } = useLanguage()
  return (
    <div className={styles.header}>
      <div className={`${styles.inner} container`}>
        {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
        <h1 className={styles.title}>{t(title)}</h1>
        {subtitle && <p className={styles.subtitle}>{t(subtitle)}</p>}
      </div>
    </div>
  )
}
