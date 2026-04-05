'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { GlobeIcon } from '@/components/Icons/Icons'
import { useLanguage } from '@/lib/LanguageContext'
import styles from './Navbar.module.css'

const NAV_LINKS = [
  { href: '/',          labelEn: 'Home',       labelPt: 'Início' },
  { href: '/characters', labelEn: 'Characters', labelPt: 'Personagens' },
  { href: '/weapons',   labelEn: 'Weapons',    labelPt: 'Armas' },
  { href: '/artifacts', labelEn: 'Artifacts',  labelPt: 'Artefatos' },
  { href: '/tier-list', labelEn: 'Tier List',  labelPt: 'Tier List' },
  { href: '/about',     labelEn: 'About',      labelPt: 'Sobre' },
]

export default function Navbar() {
  const pathname = usePathname()
  const { lang, setLang } = useLanguage()
  const [menuOpen, setMenuOpen] = useState(false)

  const label = (en: string, pt: string) => (lang === 'pt' ? pt : en)

  return (
    <>
      <nav className={styles.navbar} aria-label="Main navigation">
        <div className={styles.inner}>
          {/* Logo */}
          <Link href="/" className={styles.logo} aria-label="Genshin Guide – Início">
            <GlobeIcon size={18} style={{ color: 'var(--color-accent)' }} />
            <span>Genshin <span className={styles.logoAccent}>Guide</span></span>
          </Link>

          {/* Desktop Links */}
          <div className={styles.links} role="list">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                role="listitem"
                className={`${styles.link} ${pathname === l.href ? styles.active : ''}`}
              >
                {label(l.labelEn, l.labelPt)}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
            {/* Language toggle */}
            <div className={styles.langToggle} role="group" aria-label="Selecionar idioma / Select language">
              <button
                id="lang-pt"
                className={`${styles.langBtn} ${lang === 'pt' ? styles.activeLang : ''}`}
                onClick={() => setLang('pt')}
                aria-pressed={lang === 'pt'}
              >
                PT
              </button>
              <button
                id="lang-en"
                className={`${styles.langBtn} ${lang === 'en' ? styles.activeLang : ''}`}
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
              >
                EN
              </button>
            </div>

            {/* Hamburger */}
            <button
              id="mobile-menu-toggle"
              className={styles.hamburger}
              aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      <div
        className={`${styles.mobileMenu} ${menuOpen ? styles.open : ''}`}
        role="navigation"
        aria-label="Mobile navigation"
      >
        {NAV_LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`${styles.mobileLink} ${pathname === l.href ? styles.active : ''}`}
            onClick={() => setMenuOpen(false)}
          >
            {label(l.labelEn, l.labelPt)}
          </Link>
        ))}
        {/* Mobile lang toggle */}
        <div className={styles.mobileLangRow}>
          {(['pt', 'en'] as const).map(l => (
            <button key={l} className={`${styles.langBtn} ${lang === l ? styles.activeLang : ''}`}
              onClick={() => setLang(l)}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
    </>
  )
}
