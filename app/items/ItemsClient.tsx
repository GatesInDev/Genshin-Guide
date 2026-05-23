'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useLanguage } from '@/lib/LanguageContext'
import { UI } from '@/lib/uiStrings'
import type { LangMap } from '@/lib/uiStrings'
import { GemIcon } from '@/components/Icons/Icons'
import styles from './items.module.css'

const RARITY_COLORS: Record<number, string> = {
  5: '#c8aa5a', 4: '#b8a9f0', 3: '#6fb7e0', 2: '#77c472', 1: '#aaa',
}

const ITEM_TYPES = ['gem', 'book', 'common', 'elite', 'boss', 'weekly', 'local', 'other'] as const
type ItemType = typeof ITEM_TYPES[number]

const SECTION_LABELS: Record<string, LangMap> = {
  gem:    UI.item_type_gem,
  book:   UI.item_type_book,
  common: UI.item_type_common,
  elite:  UI.item_type_elite,
  boss:   UI.item_type_boss,
  weekly: UI.item_type_weekly,
  local:  UI.item_type_local,
  other:  UI.item_type_other,
}

const CHIP_LABELS: Record<string, { en: string; pt: string }> = {
  gem:    { en: 'Gems',       pt: 'Gemas'   },
  book:   { en: 'Books',      pt: 'Livros'  },
  common: { en: 'Common',     pt: 'Comum'   },
  elite:  { en: 'Elite',      pt: 'Elite'   },
  boss:   { en: 'Boss',       pt: 'Chefe'   },
  weekly: { en: 'Weekly',     pt: 'Semanal' },
  local:  { en: 'Local',      pt: 'Local'   },
  other:  { en: 'Weapon Mats',pt: 'Armas'   },
}

const MOBS_VISIBLE = 3

interface MobInfo   { slug: string; name: string; thumbnail?: string; type?: string }
interface DropEntry { mobSlug: string; dropRate: string }
interface ItemEntry {
  slug: string
  name: string; namePt?: string; nameJa?: string; nameZh?: string
  type: string; rarity?: number
  thumbnail?: string; description?: string
  droppedBy?: DropEntry[]
}

interface Props { items: ItemEntry[]; mobMap: Record<string, MobInfo> }

export default function ItemsClient({ items, mobMap }: Props) {
  const { lang, t } = useLanguage()
  const [search,  setSearch]  = useState('')
  const [typeFilter,   setType]   = useState('all')
  const [rarityFilter, setRarity] = useState('all')

  const availableRarities = useMemo(() =>
    [...new Set(items.map(i => i.rarity).filter((r): r is number => r != null))].sort((a, b) => b - a),
  [items])

  const filteredByType = useMemo(() => {
    const q = search.toLowerCase()
    const result: Record<string, ItemEntry[]> = {}
    for (const type of ITEM_TYPES) {
      result[type] = items.filter(i => {
        if (i.type !== type) return false
        if (rarityFilter !== 'all' && i.rarity !== parseInt(rarityFilter)) return false
        if (q) {
          const name = (lang === 'pt' ? (i.namePt ?? i.name)
            : lang === 'ja' ? (i.nameJa ?? i.name)
            : lang === 'zh' ? (i.nameZh ?? i.name)
            : i.name).toLowerCase()
          if (!name.includes(q)) return false
        }
        return true
      })
    }
    return result
  }, [items, rarityFilter, search, lang])

  const shownTypes: ItemType[] = typeFilter === 'all' ? [...ITEM_TYPES] : [typeFilter as ItemType]
  const totalCount = shownTypes.reduce((n, tp) => n + (filteredByType[tp]?.length ?? 0), 0)
  const hasFilter  = typeFilter !== 'all' || rarityFilter !== 'all' || !!search

  function reset() { setType('all'); setRarity('all'); setSearch('') }

  function displayName(i: ItemEntry) {
    if (lang === 'pt') return i.namePt ?? i.name
    if (lang === 'ja') return i.nameJa ?? i.name
    if (lang === 'zh') return i.nameZh ?? i.name
    return i.name
  }

  return (
    <div className="filter-page">

      {/* ── Filter bar ── */}
      <div className="filter-bar">
        <input
          type="search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={lang === 'pt' ? 'Buscar item…' : 'Search items…'}
          className="filter-search"
        />

        {/* Mobile dropdowns */}
        <div className="filter-mobile-selects">
          <div className="filter-mobile-item">
            <span className="filter-label">{lang === 'pt' ? 'Tipo' : 'Type'}</span>
            <select className="filter-mobile-select" value={typeFilter} onChange={e => setType(e.target.value)}>
              <option value="all">{lang === 'pt' ? 'Todos' : 'All'}</option>
              {ITEM_TYPES.map(tp => (
                <option key={tp} value={tp}>{lang === 'pt' ? CHIP_LABELS[tp].pt : CHIP_LABELS[tp].en}</option>
              ))}
            </select>
          </div>
          {availableRarities.length > 1 && (
            <div className="filter-mobile-item">
              <span className="filter-label">{lang === 'pt' ? 'Raridade' : 'Rarity'}</span>
              <select className="filter-mobile-select" value={rarityFilter} onChange={e => setRarity(e.target.value)}>
                <option value="all">{lang === 'pt' ? 'Todos' : 'All'}</option>
                {availableRarities.map(r => (
                  <option key={r} value={String(r)}>{'★'.repeat(r)}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Desktop chips — Type */}
        <div className="filter-desktop-chips">
          <div className="filter-group">
            <span className="filter-label">{lang === 'pt' ? 'Tipo' : 'Type'}</span>
            <div className="filter-chips">
              <button
                onClick={() => setType('all')}
                aria-pressed={typeFilter === 'all'}
                className={`filter-chip ${typeFilter === 'all' ? 'filter-chip-active' : ''}`}
              >
                {lang === 'pt' ? 'Todos' : 'All'}
              </button>
              {ITEM_TYPES.map(tp => (
                <button
                  key={tp}
                  onClick={() => setType(typeFilter === tp ? 'all' : tp)}
                  aria-pressed={typeFilter === tp}
                  className={`filter-chip ${typeFilter === tp ? 'filter-chip-active' : ''}`}
                >
                  {lang === 'pt' ? CHIP_LABELS[tp].pt : CHIP_LABELS[tp].en}
                </button>
              ))}
            </div>
          </div>

          {/* Rarity chips */}
          {availableRarities.length > 1 && (
            <div className="filter-group">
              <span className="filter-label">{lang === 'pt' ? 'Raridade' : 'Rarity'}</span>
              <div className="filter-chips">
                <button
                  onClick={() => setRarity('all')}
                  aria-pressed={rarityFilter === 'all'}
                  className={`filter-chip ${rarityFilter === 'all' ? 'filter-chip-active' : ''}`}
                >
                  {lang === 'pt' ? 'Todos' : 'All'}
                </button>
                {availableRarities.map(r => {
                  const color  = RARITY_COLORS[r] ?? '#888'
                  const active = rarityFilter === String(r)
                  return (
                    <button
                      key={r}
                      onClick={() => setRarity(active ? 'all' : String(r))}
                      aria-pressed={active}
                      className={`filter-chip ${active ? 'filter-chip-active' : ''}`}
                      style={active ? { borderColor: color, background: `${color}22`, color } : {}}
                    >
                      {'★'.repeat(r)}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* Count + reset */}
        <div className="filter-count-row">
          <span className="filter-count">
            {totalCount} {lang === 'pt' ? 'itens' : 'items'}
          </span>
          {hasFilter && (
            <button className="filter-reset" onClick={reset}>{t(UI.filter_reset)}</button>
          )}
        </div>
      </div>

      {/* ── Results ── */}
      {totalCount === 0 ? (
        <div className="filter-empty">
          <p>{t(UI.items_none)}</p>
        </div>
      ) : (
        shownTypes.map(tp => {
          const list = filteredByType[tp]
          if (!list?.length) return null
          return (
            <section key={tp} className={styles.typeSection} aria-labelledby={`type-${tp}`}>
              <h2 id={`type-${tp}`} className="page-section-title">{t(SECTION_LABELS[tp])}</h2>
              <div className="divider-gold" style={{ margin: 'var(--space-3) 0 var(--space-6)' }} />

              <div className="page-card-grid">
                {list.map(item => {
                  const rarityColor  = RARITY_COLORS[item.rarity ?? 3] ?? '#888'
                  const visibleDrops = item.droppedBy?.slice(0, MOBS_VISIBLE) ?? []
                  const moreCount    = Math.max(0, (item.droppedBy?.length ?? 0) - MOBS_VISIBLE)

                  return (
                    <Link
                      key={item.slug}
                      href={`/items/${item.slug}`}
                      className={styles.itemCard}
                      style={{ '--rarity-color': rarityColor, textDecoration: 'none' } as React.CSSProperties}
                    >
                      <div className={styles.itemTop}>
                        {item.thumbnail ? (
                          <Image src={item.thumbnail} alt={displayName(item)} width={56} height={56} className={styles.itemImg} />
                        ) : (
                          <div className={styles.itemImgPlaceholder}><GemIcon size={24} /></div>
                        )}
                        <div className={styles.itemInfo}>
                          <p className={styles.itemName}>{displayName(item)}</p>
                          {item.rarity && (
                            <div className={styles.itemStars}>
                              {Array.from({ length: item.rarity }).map((_, i) => (
                                <span key={i} style={{ color: rarityColor, fontSize: '0.68rem' }}>★</span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {item.description && (
                        <p className={styles.itemDescription}>{item.description}</p>
                      )}

                      {visibleDrops.length > 0 && (
                        <div className={styles.itemDrops}>
                          <p className={styles.itemDropsTitle}>{t(UI.items_dropped_by)}</p>
                          <div className={styles.mobStrip}>
                            {visibleDrops.map((drop, idx) => {
                              const mob = mobMap[drop.mobSlug]
                              const mobName = mob?.name ?? drop.mobSlug
                                .split('-').map(x => x.charAt(0).toUpperCase() + x.slice(1)).join(' ')
                              return (
                                <div key={idx} className={styles.mobThumb} title={mobName}>
                                  {mob?.thumbnail ? (
                                    <Image
                                      src={mob.thumbnail}
                                      alt={mobName}
                                      width={26}
                                      height={26}
                                      className={styles.mobThumbImg}
                                    />
                                  ) : (
                                    <span className={styles.mobThumbFallback}>{mobName[0]}</span>
                                  )}
                                </div>
                              )
                            })}
                            {moreCount > 0 && (
                              <span className={styles.mobMore}>+{moreCount}</span>
                            )}
                          </div>
                        </div>
                      )}
                    </Link>
                  )
                })}
              </div>
            </section>
          )
        })
      )}
    </div>
  )
}
