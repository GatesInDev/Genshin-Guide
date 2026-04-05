'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useLanguage } from '@/lib/LanguageContext'
import { StarIcon } from '@/components/Icons/Icons'
import styles from './characters.module.css'

type Character = {
  slug: string; name: string; namePt?: string
  element: string; weaponType: string; rarity: 4 | 5
  thumbnail?: string; region?: string; regionPt?: string
}

const ELEMENTS    = ['all', 'Pyro', 'Hydro', 'Anemo', 'Geo', 'Electro', 'Cryo', 'Dendro'] as const
const WEAPON_TYPES = ['all', 'Sword', 'Claymore', 'Polearm', 'Bow', 'Catalyst'] as const
const RARITIES    = ['all', '5', '4'] as const

const ELEMENT_COLORS: Record<string, string> = {
  Pyro: '#ef7a40', Hydro: '#31a2f4', Anemo: '#4ec99a',
  Geo: '#c8a835', Electro: '#a176d1', Cryo: '#7cc9e5', Dendro: '#79c41e',
}

const WEAPON_PT: Record<string, string> = {
  Sword: 'Espada', Claymore: 'Claymore', Polearm: 'Lança',
  Bow: 'Arco', Catalyst: 'Catalisador',
}

const WEAPON_EN: Record<string, string> = {
  all: 'All', Sword: 'Sword', Claymore: 'Claymore', Polearm: 'Polearm',
  Bow: 'Bow', Catalyst: 'Catalyst',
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
      const nameMatch = c.name.toLowerCase().includes(q) || c.namePt?.toLowerCase().includes(q)
      const regionMatch = c.region?.toLowerCase().includes(q) || c.regionPt?.toLowerCase().includes(q)
      if (!nameMatch && !regionMatch) return false
    }
    return true
  }), [characters, element, weaponType, rarity, search])

  const hasActiveFilter = element !== 'all' || weaponType !== 'all' || rarity !== 'all' || search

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
          placeholder={t('Buscar personagens…', 'Search characters…')}
          className={styles.search}
          aria-label={t('Buscar personagens', 'Search characters')}
        />

        {/* Element chips */}
        <div className={styles.filterGroup}>
          <span className={styles.filterLabel}>{t('Elemento', 'Element')}</span>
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
                {el === 'all' ? t('Todos', 'All') : el}
              </button>
            ))}
          </div>
        </div>

        {/* Weapon chips */}
        <div className={styles.filterGroup}>
          <span className={styles.filterLabel}>{t('Arma', 'Weapon')}</span>
          <div className={styles.chips}>
            {WEAPON_TYPES.map(wt => (
              <button
                key={wt}
                id={`filter-weapon-${wt}`}
                onClick={() => setWeapon(wt)}
                aria-pressed={weaponType === wt}
                className={`${styles.chip} ${weaponType === wt ? styles.chipActive : ''}`}
              >
                {wt === 'all'
                  ? t('Todas', 'All')
                  : lang === 'pt' ? (WEAPON_PT[wt] ?? wt) : (WEAPON_EN[wt] ?? wt)}
              </button>
            ))}
          </div>
        </div>

        {/* Rarity chips */}
        <div className={styles.filterGroup}>
          <span className={styles.filterLabel}>{t('Raridade', 'Rarity')}</span>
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
                {r === 'all' ? t('Todos', 'All') : `${r}★`}
              </button>
            ))}
          </div>
        </div>

        {/* Count + reset */}
        <div className={styles.countRow}>
          <span className={styles.count}>{filtered.length} {t('personagens', 'characters')}</span>
          {hasActiveFilter && (
            <button
              id="filter-reset"
              className={styles.resetBtn}
              onClick={() => { setElement('all'); setWeapon('all'); setRarity('all'); setSearch('') }}
            >
              {t('Limpar', 'Reset')}
            </button>
          )}
        </div>
      </div>

      {/* ── Grid ── */}
      {filtered.length === 0 ? (
        <div className={styles.empty}>
          <p>{t('Nenhum personagem encontrado.', 'No characters found.')}</p>
          <p>{t('Tente ajustar os filtros.', 'Try adjusting your filters.')}</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {filtered.map(c => {
            const displayName = lang === 'pt' && c.namePt ? c.namePt : c.name
            const elColor = ELEMENT_COLORS[c.element] ?? '#888'
            const is5Star = c.rarity === 5
            const weaponLabel = lang === 'pt' ? (WEAPON_PT[c.weaponType] ?? c.weaponType) : c.weaponType

            return (
              <Link
                key={c.slug}
                href={`/characters/${c.slug}`}
                id={`character-card-${c.slug}`}
                className={styles.card}
                style={{ '--el': elColor } as React.CSSProperties}
                aria-label={`${displayName} — ${c.element} ${c.weaponType}`}
              >
                {/* Rarity bar */}
                <div className={styles.rarityBar} style={{ background: is5Star ? 'var(--color-gold)' : '#8b7bc8' }} />

                {/* Portrait */}
                <div className={styles.portrait}>
                  {c.thumbnail ? (
                    <Image
                      src={c.thumbnail}
                      alt={displayName}
                      fill
                      sizes="160px"
                      className={styles.portraitImg}
                    />
                  ) : (
                    <div className={styles.portraitPlaceholder} style={{ background: `${elColor}20` }}>
                      <span style={{ fontSize: '1.5rem' }}>{displayName.charAt(0)}</span>
                    </div>
                  )}

                  {/* Element badge */}
                  <div className={styles.elBadge}
                    style={{ background: `${elColor}22`, border: `1.5px solid ${elColor}60` }}
                    title={c.element}
                  >
                    <span style={{ color: elColor, fontSize: '0.5rem', fontWeight: 800, letterSpacing: '0.04em' }}>
                      {c.element.slice(0, 3).toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div className={styles.info}>
                  <p className={styles.name}>{displayName}</p>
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
