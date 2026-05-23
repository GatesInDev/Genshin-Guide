'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useLanguage } from '@/lib/LanguageContext'
import { UI } from '@/lib/uiStrings'
import PrivacyModal from '@/components/PrivacyModal/PrivacyModal'
import styles from './Footer.module.css'

export default function Footer() {
  const year = new Date().getFullYear()
  const { t, lang } = useLanguage()
  const [privacyOpen, setPrivacyOpen] = useState(false)

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <h3>Teyvat Archive</h3>
          <p>{t(UI.footer_tagline)}</p>
        </div>

        <div className={styles.col}>
          <h4>{t(UI.footer_guide)}</h4>
          <ul>
            <li><Link href="/characters">{t(UI.nav_characters)}</Link></li>
            <li><Link href="/weapons">{t(UI.nav_weapons)}</Link></li>
            <li><Link href="/artifacts">{t(UI.nav_artifacts)}</Link></li>
            <li><Link href="/tier-list">Tier List</Link></li>
          </ul>
        </div>

        <div className={styles.col}>
          <h4>Links</h4>
          <ul>
            <li><Link href="/about">{t(UI.nav_about)}</Link></li>
            <li>
              <a href="https://genshin.hoyoverse.com/en/" target="_blank" rel="noopener noreferrer">
                {t(UI.footer_officialsite)}
              </a>
            </li>
            <li>
              <a href="https://github.com/GatesInDev/Genshin-Guide" target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </li>
            <li>
              <a href="https://ko-fi.com/gatesindev" target="_blank" rel="noopener noreferrer">
                Ko-fi
              </a>
            </li>
            <li>
              <button className={styles.privacyBtn} onClick={() => setPrivacyOpen(true)}>
                {lang === 'pt' ? 'Privacidade' : 'Privacy'}
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className={styles.bottom}>
        <p>© {year} Teyvat Archive. {t(UI.footer_madeby)} GatesInDev &amp; Stouwlnia.</p>
        <p className={styles.disclaimer}>{t(UI.footer_disclaimer)}</p>
      </div>

      {privacyOpen && <PrivacyModal onClose={() => setPrivacyOpen(false)} />}
    </footer>
  )
}
