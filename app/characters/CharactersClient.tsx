'use client'

import { useState, useMemo } from 'react'
import CharacterCard from '@/components/CharacterCard/CharacterCard'
import styles from './characters.module.css'

type Character = {
  slug: string
  name: string
  namePt: string
  element: string
  weaponType: string
  rarity: 4 | 5
  thumbnail: string
  region: string
}

const ELEMENTS = ['all', 'Pyro', 'Hydro', 'Anemo', 'Geo', 'Electro', 'Cryo', 'Dendro']
const WEAPON_TYPES = ['all', 'Sword', 'Claymore', 'Polearm', 'Bow', 'Catalyst']
const RARITIES = ['all', '5', '4']

const ELEMENT_LABELS: Record<string, { en: string; pt: string }> = {
  all:     { en: 'All', pt: 'Todos' },
  Pyro:    { en: 'Pyro', pt: 'Pyro' },
  Hydro:   { en: 'Hydro', pt: 'Hydro' },
  Anemo:   { en: 'Anemo', pt: 'Anemo' },
  Geo:     { en: 'Geo', pt: 'Geo' },
  Electro: { en: 'Electro', pt: 'Electro' },
  Cryo:    { en: 'Cryo', pt: 'Cryo' },
  Dendro:  { en: 'Dendro', pt: 'Dendro' },
}

const WEAPON_LABELS: Record<string, { en: string; pt: string }> = {
  all:      { en: 'All', pt: 'Todas' },
  Sword:    { en: 'Sword', pt: 'Espada' },
  Claymore: { en: 'Claymore', pt: 'Claymore' },
  Polearm:  { en: 'Polearm', pt: 'Lança' },
  Bow:      { en: 'Bow', pt: 'Arco' },
  Catalyst: { en: 'Catalyst', pt: 'Catalisador' },
}

interface Props {
  characters: Character[]
  lang?: 'en' | 'pt'
}

export default function CharactersClient({ characters, lang = 'pt' }: Props) {
  const [element, setElement] = useState('all')
  const [weaponType, setWeaponType] = useState('all')
  const [rarity, setRarity] = useState('all')
  const [search, setSearch] = useState('')

  const t = (en: string, pt: string) => (lang === 'pt' ? pt : en)

  const filtered = useMemo(() => {
    return characters.filter((c) => {
      if (element !== 'all' && c.element !== element) return false
      if (weaponType !== 'all' && c.weaponType !== weaponType) return false
      if (rarity !== 'all' && c.rarity !== parseInt(rarity)) return false
      if (search) {
        const q = search.toLowerCase()
        if (!c.name.toLowerCase().includes(q) && !c.namePt?.toLowerCase().includes(q)) return false
      }
      return true
    })
  }, [characters, element, weaponType, rarity, search])

  return (
    <div className={styles.wrapper}>
      {/* Filters */}
      <aside className={styles.filters} aria-label={t('Filters', 'Filtros')}>
        {/* Search */}
        <div className={styles.searchWrap}>
          <input
            id="character-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('Search characters…', 'Buscar personagens…')}
            className={styles.search}
            aria-label={t('Search characters', 'Buscar personagens')}
          />
        </div>

        {/* Element filter */}
        <div className={styles.filterGroup}>
          <h3 className={styles.filterLabel}>{t('Element', 'Elemento')}</h3>
          <div className="filter-bar">
            {ELEMENTS.map((el) => (
              <button
                key={el}
                id={`filter-element-${el}`}
                className={`filter-btn ${element === el ? 'active' : ''}`}
                onClick={() => setElement(el)}
                aria-pressed={element === el}
              >
                {ELEMENT_LABELS[el]?.[lang] ?? el}
              </button>
            ))}
          </div>
        </div>

        {/* Weapon type filter */}
        <div className={styles.filterGroup}>
          <h3 className={styles.filterLabel}>{t('Weapon', 'Arma')}</h3>
          <div className="filter-bar">
            {WEAPON_TYPES.map((wt) => (
              <button
                key={wt}
                id={`filter-weapon-${wt}`}
                className={`filter-btn ${weaponType === wt ? 'active' : ''}`}
                onClick={() => setWeaponType(wt)}
                aria-pressed={weaponType === wt}
              >
                {WEAPON_LABELS[wt]?.[lang] ?? wt}
              </button>
            ))}
          </div>
        </div>

        {/* Rarity filter */}
        <div className={styles.filterGroup}>
          <h3 className={styles.filterLabel}>{t('Rarity', 'Raridade')}</h3>
          <div className="filter-bar">
            {RARITIES.map((r) => (
              <button
                key={r}
                id={`filter-rarity-${r}`}
                className={`filter-btn ${rarity === r ? 'active' : ''}`}
                onClick={() => setRarity(r)}
                aria-pressed={rarity === r}
              >
                {r === 'all' ? t('All', 'Todos') : `${r}★`}
              </button>
            ))}
          </div>
        </div>

        {/* Count */}
        <p className={styles.count}>
          {filtered.length} {t('characters', 'personagens')}
          {(element !== 'all' || weaponType !== 'all' || rarity !== 'all' || search) && (
            <button
              id="filter-reset"
              className={styles.resetBtn}
              onClick={() => { setElement('all'); setWeaponType('all'); setRarity('all'); setSearch('') }}
            >
              {t('Reset filters', 'Limpar filtros')}
            </button>
          )}
        </p>
      </aside>

      {/* Grid */}
      <div>
        {filtered.length === 0 ? (
          <div className={styles.empty}>
            <p>{t('No characters found.', 'Nenhum personagem encontrado.')}</p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              {t('Try adjusting your filters.', 'Tente ajustar os filtros.')}
            </p>
          </div>
        ) : (
          <div className="grid-auto">
            {filtered.map((c) => (
              <CharacterCard key={c.slug} character={c as Parameters<typeof CharacterCard>[0]['character']} lang={lang} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
