'use client'

import { useState, useMemo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useLanguage } from '@/lib/LanguageContext'
import { UI } from '@/lib/uiStrings'
import type { LangMap } from '@/lib/uiStrings'
import { StarIcon } from '@/components/Icons/Icons'
import { RichText } from '@/lib/richText'
import styles from './weapons.module.css'

const RARITY_COLORS: Record<number, string> = {
  5: '#c8aa5a', 4: '#b8a9f0', 3: '#6fb7e0', 2: '#77c472', 1: '#aaa',
}

const WEAPON_TYPES = ['all', 'Sword', 'Claymore', 'Polearm', 'Bow', 'Catalyst'] as const
const RARITIES     = ['all', '5', '4', '3'] as const

const WEAPON_LABELS: Record<string, LangMap> = {
  Sword:    UI.weapon_sword,
  Claymore: UI.weapon_claymore,
  Polearm:  UI.weapon_polearm,
  Bow:      UI.weapon_bow,
  Catalyst: UI.weapon_catalyst,
}

interface Weapon {
  slug: string; name: string; namePt?: string; nameJa?: string; nameZh?: string
  type: string; rarity: number
  baseAtk?: number; maxAtk?: number; subStat?: string; subStatValue?: string
  passive?: string; passivePt?: string; passiveJa?: string; passiveZh?: string
  thumbnail?: string
}

interface CharInfo { slug: string; name: string; thumbnail?: string; element?: string }

interface Props {
  weapons: Weapon[]
  charactersByWeapon?: Record<string, CharInfo[]>
}

function renderPassive(text: string | undefined | null, nameClass: string): React.ReactNode {
  if (!text) return null
  const i = text.indexOf(':')
  if (i === -1) return text
  return (
    <>
      <span className={nameClass}>{text.slice(0, i).trim()}</span>
      {': '}
      {text.slice(i + 1).trim()}
    </>
  )
}

export default function WeaponsClient({ weapons, charactersByWeapon }: Props) {
  const { lang, t } = useLanguage()
  const [search,  setSearch]  = useState('')

  function localize(en?: string, pt?: string, ja?: string, zh?: string) {
    if (lang === 'pt') return pt ?? en
    if (lang === 'ja') return ja ?? en
    if (lang === 'zh') return zh ?? en
    return en
  }
  const [type,    setType]    = useState('all')
  const [rarity,  setRarity]  = useState('all')

  const filtered = useMemo(() => weapons.filter(w => {
    if (type !== 'all' && w.type !== type) return false
    if (rarity !== 'all' && w.rarity !== parseInt(rarity)) return false
    if (search) {
      const q = search.toLowerCase()
      const localName = localize(w.name, w.namePt, w.nameJa, w.nameZh) ?? w.name
      if (!localName.toLowerCase().includes(q) && !w.name.toLowerCase().includes(q)) return false
    }
    return true
  }), [weapons, type, rarity, search])

  const hasFilter = type !== 'all' || rarity !== 'all' || !!search

  return (
    <div className="filter-page">
      {/* Filter bar */}
      <div className="filter-bar">
        <input
          type="search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={t(UI.weapons_search)}
          className="filter-search"
        />

        {/* Mobile dropdowns */}
        <div className="filter-mobile-selects">
          <div className="filter-mobile-item">
            <span className="filter-label">{t(UI.filter_type)}</span>
            <select className="filter-mobile-select" value={type} onChange={e => setType(e.target.value)}>
              {WEAPON_TYPES.map(wt => (
                <option key={wt} value={wt}>
                  {wt === 'all' ? t(UI.filter_all) : t(WEAPON_LABELS[wt] ?? UI.filter_all)}
                </option>
              ))}
            </select>
          </div>
          <div className="filter-mobile-item">
            <span className="filter-label">{t(UI.filter_rarity)}</span>
            <select className="filter-mobile-select" value={rarity} onChange={e => setRarity(e.target.value)}>
              {RARITIES.map(r => (
                <option key={r} value={r}>{r === 'all' ? t(UI.filter_all) : `${r}★`}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Desktop chips */}
        <div className="filter-desktop-chips">
          <div className="filter-group">
            <span className="filter-label">{t(UI.filter_type)}</span>
            <div className="filter-chips">
              {WEAPON_TYPES.map(wt => (
                <button
                  key={wt}
                  onClick={() => setType(wt)}
                  aria-pressed={type === wt}
                  className={`filter-chip ${type === wt ? 'filter-chip-active' : ''}`}
                >
                  {wt === 'all' ? t(UI.filter_all) : t(WEAPON_LABELS[wt] ?? UI.filter_all)}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <span className="filter-label">{t(UI.filter_rarity)}</span>
            <div className="filter-chips">
              {RARITIES.map(r => {
                const color = r === '5' ? 'var(--color-gold)' : r === '4' ? '#b8a9f0' : r === '3' ? '#6fb7e0' : undefined
                return (
                  <button
                    key={r}
                    onClick={() => setRarity(r)}
                    aria-pressed={rarity === r}
                    className={`filter-chip ${rarity === r ? 'filter-chip-active' : ''}`}
                    style={r !== 'all' && rarity === r && color ? {
                      borderColor: color, color, background: `${color}20`,
                    } : {}}
                  >
                    {r === 'all' ? t(UI.filter_all) : `${r}★`}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="filter-count-row">
          <span className="filter-count">{filtered.length} {t(UI.weapons_count)}</span>
          {hasFilter && (
            <button className="filter-reset" onClick={() => { setSearch(''); setType('all'); setRarity('all') }}>
              {t(UI.filter_reset)}
            </button>
          )}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="filter-empty">
          <p>{t(UI.weapons_none)}</p>
          <p>{t(UI.filter_try_adjust)}</p>
        </div>
      ) : (
        <div className="page-card-grid">
          {filtered.map(w => {
            const rarityColor = RARITY_COLORS[w.rarity] ?? '#888'
            return (
              <Link
                key={w.slug}
                href={`/weapons/${w.slug}`}
                className={`${styles.weaponCard} glass-card`}
                style={{
                  '--rarity-color': rarityColor,
                  background: `linear-gradient(${rarityColor} 3px, transparent 0), var(--color-surface)`,
                } as React.CSSProperties}
              >
                <div className={styles.weaponTop}>
                  {w.thumbnail ? (
                    <Image src={w.thumbnail} alt={w.name} width={64} height={64} className={styles.weaponImg} />
                  ) : (
                    <div className={styles.weaponImgPlaceholder} />
                  )}
                  <div className={styles.weaponInfo}>
                    <p className={styles.weaponName}>{localize(w.name, w.namePt, w.nameJa, w.nameZh)}</p>
                    <div className={styles.weaponStars}>
                      {Array.from({ length: w.rarity }).map((_, i) => (
                        <StarIcon key={i} size={10} style={{ color: rarityColor }} />
                      ))}
                    </div>
                  </div>
                </div>

                {(w.baseAtk || w.maxAtk || w.subStat) && (
                  <div className={styles.weaponStats}>
                    {w.maxAtk ? (
                      <span className={styles.weaponStat}>
                        <span className={styles.statKey}>ATK Lv90</span> {w.maxAtk}
                      </span>
                    ) : w.baseAtk ? (
                      <span className={styles.weaponStat}>
                        <span className={styles.statKey}>ATK Base</span> {w.baseAtk}
                      </span>
                    ) : null}
                    {w.subStat && (
                      <span className={styles.weaponStat}>
                        <span className={styles.statKey}>{w.subStat}</span> {w.subStatValue}
                      </span>
                    )}
                  </div>
                )}

                {w.passive && (
                  <p className={styles.weaponPassive}>
                    {renderPassive(localize(w.passive, w.passivePt, w.passiveJa, w.passiveZh), styles.passiveName)}
                  </p>
                )}

                {(() => {
                  const chars = charactersByWeapon?.[w.slug]
                  if (!chars?.length) return null
                  const visible = chars.slice(0, 3)
                  const extra = chars.length - 3
                  return (
                    <div className={styles.charStrip}>
                      {visible.map(c => (
                        <div key={c.slug} className={styles.charThumb} title={c.name}>
                          {c.thumbnail ? (
                            <Image src={c.thumbnail} alt={c.name} width={26} height={26} className={styles.charThumbImg} />
                          ) : (
                            <span className={styles.charThumbFallback}>{c.name[0]}</span>
                          )}
                        </div>
                      ))}
                      {extra > 0 && <span className={styles.charMore}>+{extra}</span>}
                    </div>
                  )
                })()}
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
