'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useLanguage } from '@/lib/LanguageContext'
import { UI } from '@/lib/uiStrings'
import type { LangMap } from '@/lib/uiStrings'
import { StarIcon, ElementIcon } from '@/components/Icons/Icons'
import styles from './characters.module.css'

type Character = {
  slug: string; name: string; namePt?: string; nameJa?: string; nameZh?: string
  element: string; weaponType: string; rarity: 4 | 5
  thumbnail?: string; region?: string; regionPt?: string; regionJa?: string; regionZh?: string
}

const ELEMENTS    = ['all', 'Pyro', 'Hydro', 'Anemo', 'Geo', 'Electro', 'Cryo', 'Dendro'] as const
const WEAPON_TYPES = ['all', 'Sword', 'Claymore', 'Polearm', 'Bow', 'Catalyst'] as const
const RARITIES    = ['all', '5', '4'] as const

const ELEMENT_COLORS: Record<string, string> = {
  Pyro: '#ef7a40', Hydro: '#31a2f4', Anemo: '#4ec99a',
  Geo: '#c8a835', Electro: '#a176d1', Cryo: '#7cc9e5', Dendro: '#79c41e',
}

const WEAPON_LABELS: Record<string, LangMap> = {
  Sword:    UI.weapon_sword,
  Claymore: UI.weapon_claymore,
  Polearm:  UI.weapon_polearm,
  Bow:      UI.weapon_bow,
  Catalyst: UI.weapon_catalyst,
}

interface Props { characters: Character[] }

export default function CharactersClient({ characters }: Props) {
  const { lang, t } = useLanguage()
  const [element, setElement]     = useState('all')
  const [weaponType, setWeapon]   = useState('all')
  const [rarity, setRarity]       = useState('all')
  const [search, setSearch]       = useState('')

  const filtered = useMemo(() => characters.filter((c) => {
    if (element !== 'all' && c.element !== element) return false
    if (weaponType !== 'all' && c.weaponType !== weaponType) return false
    if (rarity !== 'all' && c.rarity !== parseInt(rarity)) return false
    if (search) {
      const q = search.toLowerCase()
      const nameMatch = c.name.toLowerCase().includes(q)
        || c.namePt?.toLowerCase().includes(q)
        || c.nameJa?.toLowerCase().includes(q)
        || c.nameZh?.toLowerCase().includes(q)
      const regionMatch = c.region?.toLowerCase().includes(q)
        || c.regionPt?.toLowerCase().includes(q)
        || c.regionJa?.toLowerCase().includes(q)
        || c.regionZh?.toLowerCase().includes(q)
      if (!nameMatch && !regionMatch) return false
    }
    return true
  }), [characters, element, weaponType, rarity, search])

  const hasActiveFilter = element !== 'all' || weaponType !== 'all' || rarity !== 'all' || search

  function displayName(c: Character): string {
    if (lang === 'pt') return c.namePt ?? c.name
    if (lang === 'ja') return c.nameJa ?? c.name
    if (lang === 'zh') return c.nameZh ?? c.name
    return c.name
  }

  return (
    <div className={styles.page}>
      {/* ── Top filter bar ── */}
      <div className={styles.filterBar}>
        {/* Search */}
        <input
          id="character-search"
          type="search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={t(UI.chars_search)}
          className={styles.search}
          aria-label={t(UI.chars_search)}
        />

        {/* Mobile dropdowns */}
        <div className={styles.mobileFilters}>
          <div className={styles.mobileFilterItem}>
            <span className={styles.filterLabel}>{t(UI.filter_element)}</span>
            <select className={styles.mobileSelect} value={element} onChange={e => setElement(e.target.value)}>
              {ELEMENTS.map(el => (
                <option key={el} value={el}>{el === 'all' ? t(UI.filter_all) : el}</option>
              ))}
            </select>
          </div>
          <div className={styles.mobileFilterItem}>
            <span className={styles.filterLabel}>{t(UI.filter_weapon)}</span>
            <select className={styles.mobileSelect} value={weaponType} onChange={e => setWeapon(e.target.value)}>
              {WEAPON_TYPES.map(wt => (
                <option key={wt} value={wt}>{wt === 'all' ? t(UI.filter_all_f) : t(WEAPON_LABELS[wt] ?? UI.filter_all)}</option>
              ))}
            </select>
          </div>
          <div className={styles.mobileFilterItem}>
            <span className={styles.filterLabel}>{t(UI.filter_rarity)}</span>
            <select className={styles.mobileSelect} value={rarity} onChange={e => setRarity(e.target.value)}>
              {RARITIES.map(r => (
                <option key={r} value={r}>{r === 'all' ? t(UI.filter_all) : `${r}★`}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Desktop chips */}
        <div className={styles.desktopFilters}>
          {/* Element chips */}
          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}>{t(UI.filter_element)}</span>
            <div className={styles.chips}>
              {ELEMENTS.map(el => (
                <button
                  key={el}
                  id={`filter-element-${el}`}
                  onClick={() => setElement(el)}
                  aria-pressed={element === el}
                  className={`${styles.chip} ${element === el ? styles.chipActive : ''}`}
                  style={el !== 'all' && element === el ? {
                    borderColor: ELEMENT_COLORS[el],
                    background: `${ELEMENT_COLORS[el]}20`,
                    color: ELEMENT_COLORS[el],
                  } : {}}
                >
                  {el === 'all' ? t(UI.filter_all) : (
                    <span className={styles.chipIconWrap}>
                      <ElementIcon element={el} size={14} />
                      {el}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Weapon chips */}
          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}>{t(UI.filter_weapon)}</span>
            <div className={styles.chips}>
              {WEAPON_TYPES.map(wt => (
                <button
                  key={wt}
                  id={`filter-weapon-${wt}`}
                  onClick={() => setWeapon(wt)}
                  aria-pressed={weaponType === wt}
                  className={`${styles.chip} ${weaponType === wt ? styles.chipActive : ''}`}
                >
                  {wt === 'all' ? t(UI.filter_all_f) : t(WEAPON_LABELS[wt] ?? UI.filter_all)}
                </button>
              ))}
            </div>
          </div>

          {/* Rarity chips */}
          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}>{t(UI.filter_rarity)}</span>
            <div className={styles.chips}>
              {RARITIES.map(r => (
                <button
                  key={r}
                  id={`filter-rarity-${r}`}
                  onClick={() => setRarity(r)}
                  aria-pressed={rarity === r}
                  className={`${styles.chip} ${rarity === r ? styles.chipActive : ''}`}
                  style={r !== 'all' && rarity === r ? { borderColor: r === '5' ? 'var(--color-gold)' : '#8b7bc8', color: r === '5' ? 'var(--color-gold)' : '#8b7bc8', background: r === '5' ? 'rgba(200,168,90,0.1)' : 'rgba(139,123,200,0.1)' } : {}}
                >
                  {r === 'all' ? t(UI.filter_all) : `${r}★`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Count + reset */}
        <div className={styles.countRow}>
          <span className={styles.count}>{filtered.length} {t(UI.chars_count)}</span>
          {hasActiveFilter && (
            <button
              id="filter-reset"
              className={styles.resetBtn}
              onClick={() => { setElement('all'); setWeapon('all'); setRarity('all'); setSearch('') }}
            >
              {t(UI.filter_reset)}
            </button>
          )}
        </div>
      </div>

      {/* ── Grid ── */}
      {filtered.length === 0 ? (
        <div className={styles.empty}>
          <p>{t(UI.chars_none)}</p>
          <p>{t(UI.filter_try_adjust)}</p>
        </div>
      ) : (
        <div key={`${element}|${weaponType}|${rarity}`} className={styles.grid}>
          {filtered.map((c, index) => {
            const name = displayName(c)
            const elColor = ELEMENT_COLORS[c.element] ?? '#888'
            const is5Star = c.rarity === 5
            const weaponLabel = t(WEAPON_LABELS[c.weaponType] ?? UI.filter_all)

            return (
              <Link
                key={c.slug}
                href={`/characters/${c.slug}`}
                id={`character-card-${c.slug}`}
                className={styles.card}
                style={{ '--el': elColor, '--rarity-color': is5Star ? 'var(--color-gold)' : '#8b7bc8', '--card-i': Math.min(index, 24) } as React.CSSProperties}
                aria-label={`${name} — ${c.element} ${c.weaponType}`}
              >

                {/* Portrait */}
                <div className={styles.portrait}>
                  {c.thumbnail ? (
                    <Image
                      src={c.thumbnail}
                      alt={name}
                      fill
                      sizes="160px"
                      className={styles.portraitImg}
                      onLoad={(e) => (e.currentTarget as HTMLImageElement).classList.add(styles.portraitImgLoaded)}
                    />
                  ) : (
                    <div className={styles.portraitPlaceholder} style={{ background: `${elColor}20` }}>
                      <span style={{ fontSize: '1.5rem' }}>{name.charAt(0)}</span>
                    </div>
                  )}

                  {/* Element badge */}
                  <div className={styles.elBadge}
                    style={{ background: `${elColor}22`, border: `1.5px solid ${elColor}60` }}
                    title={c.element}
                  >
                    <ElementIcon element={c.element} size={14} />
                  </div>
                </div>

                {/* Info */}
                <div className={styles.info}>
                  <p className={styles.name}>{name}</p>
                  <div className={styles.meta}>
                    <span className={styles.weapon}>{weaponLabel}</span>
                    <span className={styles.stars} style={{ color: is5Star ? 'var(--color-gold)' : '#8b7bc8' }}>
                      {Array.from({ length: c.rarity }).map((_, i) => <StarIcon key={i} size={9} />)}
                    </span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
