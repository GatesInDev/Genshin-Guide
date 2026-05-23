'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useLanguage } from '@/lib/LanguageContext'
import type { Lang } from '@/lib/uiStrings'
import { UI } from '@/lib/uiStrings'
import {
  HomeIcon, CharacterIcon, WeaponIcon, ArtifactIcon,
  GemIcon, DomainIcon, SkullIcon, TierListIcon,
  SettingsIcon, ExternalLinkIcon, CopyIcon, ArrowUpIcon,
  GlobeIcon, BookIcon, SparkleIcon, HexagonIcon,
} from '@/components/Icons/Icons'
import styles from './ContextMenu.module.css'

interface MenuState {
  visible: boolean
  x: number
  y: number
  link: { href: string } | null
  charData: { slug: string; name: string } | null
}

const NAV_ITEMS = [
  { href: '/',           labelKey: 'nav_home'       as const, Icon: HomeIcon       },
  { href: '/characters', labelKey: 'nav_characters' as const, Icon: CharacterIcon  },
  { href: '/weapons',    labelKey: 'nav_weapons'    as const, Icon: WeaponIcon     },
  { href: '/artifacts',  labelKey: 'nav_artifacts'  as const, Icon: ArtifactIcon   },
  { href: '/items',      labelKey: 'nav_items'      as const, Icon: GemIcon        },
  { href: '/domains',    labelKey: 'nav_domains'    as const, Icon: DomainIcon     },
  { href: '/mobs',       labelKey: 'nav_enemies'    as const, Icon: SkullIcon      },
  { href: '/tier-list',  labelKey: 'nav_tierlist'   as const, Icon: TierListIcon   },
] as const

const LANGS: { code: Lang; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'pt', label: 'PT' },
  { code: 'ja', label: '日本語' },
  { code: 'zh', label: '中文' },
]

const CTX_LABELS = {
  open_new_tab:      { en: 'Open in new tab',   pt: 'Abrir em nova aba',    ja: '新しいタブで開く',  zh: '在新标签页中打开' },
  copy_link:         { en: 'Copy link',         pt: 'Copiar link',          ja: 'リンクをコピー',    zh: '复制链接'       },
  copied:            { en: 'Copied!',           pt: 'Copiado!',             ja: 'コピーしました！',  zh: '已复制！'       },
  back_top:          { en: 'Back to top',       pt: 'Voltar ao topo',       ja: 'トップに戻る',      zh: '回到顶部'       },
  navigate:          { en: 'Navigate',          pt: 'Navegar',              ja: 'ナビゲート',        zh: '导航'           },
  language:          { en: 'Language',          pt: 'Idioma',               ja: '言語',             zh: '语言'           },
  tab_overview:      { en: 'Overview',          pt: 'Visão Geral',          ja: '概要',             zh: '概览'           },
  tab_stats:         { en: 'Stats',             pt: 'Atributos',            ja: '属性',             zh: '属性'           },
  tab_talents:       { en: 'Talents',           pt: 'Talentos',             ja: '天賦',             zh: '天赋'           },
  tab_constellations:{ en: 'Constellations',    pt: 'Constelações',         ja: '命座',             zh: '命座'           },
  tab_materials:     { en: 'Materials',         pt: 'Materiais',            ja: '素材',             zh: '素材'           },
  tab_builds:        { en: 'Builds',            pt: 'Builds',               ja: 'ビルド',           zh: '配装'           },
} as const

const CHAR_TABS = [
  { key: 'overview',     Icon: CharacterIcon, labelKey: 'tab_overview'       as const },
  { key: 'stats',        Icon: TierListIcon,  labelKey: 'tab_stats'          as const },
  { key: 'talentos',     Icon: SparkleIcon,   labelKey: 'tab_talents'        as const },
  { key: 'constelacoes', Icon: HexagonIcon,    labelKey: 'tab_constellations' as const },
  { key: 'materiais',    Icon: GemIcon,       labelKey: 'tab_materials'      as const },
  { key: 'builds',       Icon: WeaponIcon,    labelKey: 'tab_builds'         as const },
] as const

export default function ContextMenu() {
  const pathname = usePathname()
  const router   = useRouter()
  const { lang, setLang, t } = useLanguage()
  const menuRef  = useRef<HTMLDivElement>(null)

  const [menu, setMenu]     = useState<MenuState>({ visible: false, x: 0, y: 0, link: null, charData: null })
  const [copied, setCopied] = useState(false)

  const close = useCallback(() => setMenu(m => ({ ...m, visible: false })), [])

  // Close on route change
  useEffect(() => { close() }, [pathname, close])

  // Trap contextmenu
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      // Let browser handle native inputs
      if (target.closest('input, textarea, select, [contenteditable="true"]')) return

      e.preventDefault()

      const anchor = target.closest('a')
      const href   = anchor instanceof HTMLAnchorElement ? anchor.href : null
      const link   = href ? { href } : null

      let charData: { slug: string; name: string } | null = null
      if (anchor instanceof HTMLAnchorElement) {
        const slug = anchor.dataset.charslug
        const name = anchor.dataset.charname
        if (slug && name) charData = { slug, name }
      }

      setMenu({ visible: true, x: e.clientX, y: e.clientY, link, charData })
      setCopied(false)
    }
    document.addEventListener('contextmenu', handler)
    return () => document.removeEventListener('contextmenu', handler)
  }, [])

  // Close on outside click / scroll / Escape
  useEffect(() => {
    if (!menu.visible) return

    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    const onScroll = () => close()
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) close()
    }

    document.addEventListener('keydown', onKey)
    document.addEventListener('scroll', onScroll, { capture: true, passive: true })
    document.addEventListener('mousedown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('scroll', onScroll, { capture: true })
      document.removeEventListener('mousedown', onDown)
    }
  }, [menu.visible, close])

  // Flip position if it would overflow viewport
  useEffect(() => {
    if (!menu.visible || !menuRef.current) return
    const el  = menuRef.current
    const rect = el.getBoundingClientRect()
    const vw  = window.innerWidth
    const vh  = window.innerHeight
    if (rect.right  > vw - 8) el.style.left = `${menu.x - rect.width}px`
    if (rect.bottom > vh - 8) el.style.top  = `${menu.y - rect.height}px`
  }, [menu.visible, menu.x, menu.y])

  const lStr = (map: Record<string, string>) => (map as Record<string, string>)[lang] ?? map.en

  if (!menu.visible) return null

  return (
    <div
      ref={menuRef}
      className={styles.menu}
      style={{ top: menu.y, left: menu.x }}
      onContextMenu={e => e.preventDefault()}
      role="menu"
      aria-label="Context menu"
    >
      {/* Branding header */}
      <div className={styles.header}>
        <BookIcon size={12} className={styles.headerIcon} />
        <span>Teyvat Archive</span>
      </div>

      {/* Link actions */}
      {menu.link && (
        <>
          <div className={styles.section}>
            <button
              className={styles.item}
              onClick={() => { window.open(menu.link!.href, '_blank', 'noopener,noreferrer'); close() }}
              role="menuitem"
            >
              <ExternalLinkIcon size={13} className={styles.itemIcon} />
              {lStr(CTX_LABELS.open_new_tab)}
            </button>
            <button
              className={`${styles.item} ${copied ? styles.itemCopied : ''}`}
              onClick={() => {
                navigator.clipboard.writeText(menu.link!.href).catch(() => {})
                setCopied(true)
                setTimeout(close, 900)
              }}
              role="menuitem"
            >
              <CopyIcon size={13} className={styles.itemIcon} />
              {copied ? lStr(CTX_LABELS.copied) : lStr(CTX_LABELS.copy_link)}
            </button>
          </div>
          <div className={styles.sep} />
        </>
      )}

      {/* Character tabs (when right-clicking a character link) */}
      {menu.charData ? (
        <>
          <div className={styles.sectionLabel}>
            <CharacterIcon size={10} style={{ opacity: 0.6 }} />
            {menu.charData.name}
          </div>
          <div className={styles.section}>
            {CHAR_TABS.map(({ key, Icon, labelKey }) => (
              <Link
                key={key}
                href={`/characters/${menu.charData!.slug}?tab=${key}`}
                className={styles.item}
                onClick={close}
                role="menuitem"
              >
                <Icon size={13} className={styles.itemIcon} />
                {lStr(CTX_LABELS[labelKey])}
              </Link>
            ))}
          </div>
        </>
      ) : (
        <>
          {/* Navigation */}
          <div className={styles.sectionLabel}>{lStr(CTX_LABELS.navigate)}</div>
          <div className={styles.section}>
            {NAV_ITEMS.map(({ href, labelKey, Icon }) => (
              <Link
                key={href}
                href={href}
                className={`${styles.item} ${pathname === href || (href !== '/' && pathname.startsWith(href)) ? styles.itemActive : ''}`}
                onClick={close}
                role="menuitem"
              >
                <Icon size={13} className={styles.itemIcon} />
                {t(UI[labelKey])}
              </Link>
            ))}
          </div>
        </>
      )}

      <div className={styles.sep} />

      {/* Utilities */}
      <div className={styles.section}>
        <button
          className={styles.item}
          onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); close() }}
          role="menuitem"
        >
          <ArrowUpIcon size={13} className={styles.itemIcon} />
          {lStr(CTX_LABELS.back_top)}
        </button>
        <Link href="/settings" className={styles.item} onClick={close} role="menuitem">
          <SettingsIcon size={13} className={styles.itemIcon} />
          {t(UI.nav_settings)}
        </Link>
      </div>

      <div className={styles.sep} />

      {/* Language */}
      <div className={styles.langSection}>
        <span className={styles.langLabel}>
          <GlobeIcon size={11} />
          {lStr(CTX_LABELS.language)}
        </span>
        <div className={styles.langPills}>
          {LANGS.map(l => (
            <button
              key={l.code}
              className={`${styles.langPill} ${lang === l.code ? styles.langActive : ''}`}
              onClick={() => { setLang(l.code); close() }}
              role="menuitemradio"
              aria-checked={lang === l.code}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
