'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'
import {
  HomeIcon, CharacterIcon, WeaponIcon, ArtifactIcon,
  TierListIcon, AboutIcon, DomainIcon, SkullIcon,
  SettingsIcon, GlobeIcon, XIcon, BookIcon, CalendarIcon, GemIcon,
  MenuIcon,
} from '@/components/Icons/Icons'
import { useLanguage } from '@/lib/LanguageContext'
import type { Lang } from '@/lib/uiStrings'
import { UI } from '@/lib/uiStrings'
import type { LangMap } from '@/lib/uiStrings'
import styles from './Navbar.module.css'

interface NavItem {
  href: string
  label: LangMap
  Icon: React.ComponentType<{ size?: number }>
}

const PILL_ITEMS: NavItem[] = [
  { href: '/characters', label: UI.nav_characters, Icon: CharacterIcon },
  { href: '/weapons',    label: UI.nav_weapons,    Icon: WeaponIcon    },
  { href: '/artifacts',  label: UI.nav_artifacts,  Icon: ArtifactIcon  },
  { href: '/domains',    label: UI.nav_domains,    Icon: DomainIcon    },
  { href: '/mobs',       label: UI.nav_enemies,    Icon: SkullIcon     },
  { href: '/tier-list',  label: UI.nav_tierlist,   Icon: TierListIcon  },
  { href: '/calendar',   label: UI.nav_calendar,   Icon: CalendarIcon  },
]

const BOTTOM_NAV_ITEMS: NavItem[] = [
  { href: '/',           label: UI.nav_home,       Icon: HomeIcon      },
  { href: '/characters', label: UI.nav_characters, Icon: CharacterIcon },
  { href: '/weapons',    label: UI.nav_weapons,    Icon: WeaponIcon    },
  { href: '/tier-list',  label: UI.nav_tierlist,   Icon: TierListIcon  },
]

const DRAWER_ITEMS: NavItem[] = [
  { href: '/',           label: UI.nav_home,       Icon: HomeIcon      },
  { href: '/characters', label: UI.nav_characters, Icon: CharacterIcon },
  { href: '/weapons',    label: UI.nav_weapons,    Icon: WeaponIcon    },
  { href: '/artifacts',  label: UI.nav_artifacts,  Icon: ArtifactIcon  },
  { href: '/items',      label: UI.nav_items,      Icon: GemIcon       },
  { href: '/domains',    label: UI.nav_domains,    Icon: DomainIcon    },
  { href: '/mobs',       label: UI.nav_enemies,    Icon: SkullIcon     },
  { href: '/tier-list',  label: UI.nav_tierlist,   Icon: TierListIcon  },
  { href: '/calendar',   label: UI.nav_calendar,   Icon: CalendarIcon  },
  { href: '/about',      label: UI.nav_about,      Icon: AboutIcon     },
  { href: '/settings',   label: UI.nav_settings,   Icon: SettingsIcon  },
]

const LANGS: { code: Lang; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'pt', label: 'PT' },
  { code: 'ja', label: '日本語' },
  { code: 'zh', label: '中文' },
]

export default function Navbar() {
  const pathname = usePathname()
  const { lang, setLang, t } = useLanguage()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const langRef = useRef<HTMLDivElement>(null)

  // Character detail pages have their own bottom tab bar — hide global bottom nav
  const isCharacterDetail = /^\/characters\/[^/]+/.test(pathname)

  useEffect(() => {
    if (isCharacterDetail) {
      document.body.classList.add('has-char-detail')
    } else {
      document.body.classList.remove('has-char-detail')
    }
    return () => { document.body.classList.remove('has-char-detail') }
  }, [isCharacterDetail])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setDrawerOpen(false); setLangOpen(false) }, [pathname])

  useEffect(() => {
    if (!langOpen) return
    const handler = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [langOpen])

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [drawerOpen])

  function isActive(href: string) {
    if (href === '/') return pathname === '/'
    return pathname.startsWith(href)
  }

  return (
    <>
      <header className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}>
        <div className={styles.inner}>

          <Link href="/" className={styles.logo} aria-label="Teyvat Archive home">
            <BookIcon size={18} className={styles.logoCrystal} />
            <span className={styles.logoText}>
              Teyvat <span className={styles.logoAccent}>Archive</span>
            </span>
          </Link>

          <nav className={styles.pill} aria-label="Main navigation">
            {PILL_ITEMS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={`${styles.pillItem} ${isActive(href) ? styles.pillActive : ''}`}
                aria-current={isActive(href) ? 'page' : undefined}
              >
                {t(label)}
              </Link>
            ))}
          </nav>

          <div className={styles.actions}>
            <Link
              href="/about"
              className={`${styles.iconBtn} ${isActive('/about') ? styles.iconBtnActive : ''}`}
              aria-label={t(UI.nav_about)}
            >
              <AboutIcon size={16} />
            </Link>

            <Link
              href="/settings"
              className={`${styles.iconBtn} ${isActive('/settings') ? styles.iconBtnActive : ''}`}
              aria-label={t(UI.nav_settings)}
            >
              <SettingsIcon size={16} />
            </Link>

            <div ref={langRef} className={styles.langWrap}>
              <button
                className={`${styles.langBtn} ${langOpen ? styles.langBtnOpen : ''}`}
                onClick={() => setLangOpen(o => !o)}
                aria-label="Select language"
                aria-expanded={langOpen}
              >
                <GlobeIcon size={13} />
                <span>{lang.toUpperCase()}</span>
              </button>
              {langOpen && (
                <div className={styles.langDropdown} role="listbox">
                  {LANGS.map(l => (
                    <button
                      key={l.code}
                      role="option"
                      aria-selected={lang === l.code}
                      className={`${styles.langOption} ${lang === l.code ? styles.langOptionActive : ''}`}
                      onClick={() => { setLang(l.code); setLangOpen(false) }}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              className={`${styles.burger} ${drawerOpen ? styles.burgerOpen : ''}`}
              onClick={() => setDrawerOpen(o => !o)}
              aria-label={drawerOpen ? t(UI.nav_close_menu) : t(UI.nav_open_menu)}
              aria-expanded={drawerOpen}
            >
              <span /><span /><span />
            </button>
          </div>

        </div>
      </header>

      <div
        className={`${styles.overlay} ${drawerOpen ? styles.overlayVisible : ''}`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />

      <aside
        className={`${styles.drawer} ${drawerOpen ? styles.drawerOpen : ''}`}
        aria-label="Navigation drawer"
        aria-hidden={!drawerOpen}
      >
        <div className={styles.drawerHead}>
          <span className={styles.drawerBrand}>
            <BookIcon size={16} className={styles.logoCrystal} />
            Teyvat <span className={styles.logoAccent}>Archive</span>
          </span>
          <button
            className={styles.drawerClose}
            onClick={() => setDrawerOpen(false)}
            aria-label={t(UI.nav_close_menu)}
          >
            <XIcon size={18} />
          </button>
        </div>

        <nav className={styles.drawerNav}>
          {DRAWER_ITEMS.map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              className={`${styles.drawerItem} ${isActive(href) ? styles.drawerItemActive : ''}`}
              onClick={() => setDrawerOpen(false)}
              aria-current={isActive(href) ? 'page' : undefined}
            >
              <span className={styles.drawerItemIcon}><Icon size={18} /></span>
              <span className={styles.drawerItemLabel}>{t(label)}</span>
              {isActive(href) && <span className={styles.drawerActiveDot} />}
            </Link>
          ))}
        </nav>

        <div className={styles.drawerFoot}>
          <p className={styles.drawerLangLabel}>
            <GlobeIcon size={12} /> Language
          </p>
          <div className={styles.drawerLangs}>
            {LANGS.map(l => (
              <button
                key={l.code}
                className={`${styles.drawerLangPill} ${lang === l.code ? styles.drawerLangActive : ''}`}
                onClick={() => setLang(l.code)}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* ── Bottom nav (mobile only, hidden on character detail) ── */}
      {!isCharacterDetail && (
        <nav className={styles.bottomNav} aria-label="Primary navigation">
          <div className={styles.bottomNavInner}>
            {BOTTOM_NAV_ITEMS.map(({ href, label, Icon }) => (
              <Link
                key={href}
                href={href}
                className={`${styles.bottomNavItem} ${isActive(href) ? styles.bottomNavActive : ''}`}
                aria-current={isActive(href) ? 'page' : undefined}
              >
                <Icon size={22} />
                <span className={styles.bottomNavLabel}>{t(label)}</span>
              </Link>
            ))}
            <button
              className={`${styles.bottomNavItem} ${drawerOpen ? styles.bottomNavActive : ''}`}
              onClick={() => setDrawerOpen(o => !o)}
              aria-label={t(UI.nav_open_menu)}
              aria-expanded={drawerOpen}
            >
              <MenuIcon size={22} />
              <span className={styles.bottomNavLabel}>
                {({ en: 'More', pt: 'Mais', ja: 'もっと', zh: '更多' } as Record<string, string>)[lang] ?? 'More'}
              </span>
            </button>
          </div>
        </nav>
      )}
    </>
  )
}
