'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useLanguage } from '@/lib/LanguageContext'
import { UI } from '@/lib/uiStrings'
import type { LangMap } from '@/lib/uiStrings'
import { StarIcon, ElementIcon } from '@/components/Icons/Icons'
import styles from './characters.module.css'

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

const TIER_COLOR: Record<string, string> = {
  S: '#ef7a40', A: '#c8a85a', B: '#4ec99a', C: '#8e8e9a',
}

const ELEMENTS    = ['all', 'Pyro', 'Hydro', 'Anemo', 'Geo', 'Electro', 'Cryo', 'Dendro'] as const
const WEAPON_TYPES = ['all', 'Sword', 'Claymore', 'Polearm', 'Bow', 'Catalyst'] as const
const RARITIES    = ['all', '5', '4'] as const

type TalentPreview = { type: string; name: string; namePt?: string; nameJa?: string; nameZh?: string; icon?: string; videoUrl?: string }

type Character = {
  slug: string; name: string; namePt?: string; nameJa?: string; nameZh?: string
  element: string; weaponType: string; rarity: 4 | 5; tier?: string
  thumbnail?: string; region?: string; regionPt?: string; regionJa?: string; regionZh?: string
  talents?: TalentPreview[]
}

// ── Per-card component with hover + skill cycling ─────────────────────────

const TYPE_CLASS: Record<string, string> = {
  Normal: styles.talentNormal, Skill: styles.talentSkill, Burst: styles.talentBurst,
}

function CharacterCardItem({ c, index }: { c: Character; index: number }) {
  const { lang, t } = useLanguage()
  const TYPE_LABEL: Record<string, string> = {
    Normal: t(UI.talent_normal), Skill: t(UI.talent_skill), Burst: t(UI.talent_burst),
  }
  const [hovered, setHovered] = useState(false)
  const [slide, setSlide]     = useState(0)

  const activeTalents = useMemo(() =>
    (c.talents ?? []).filter(tal =>
      ['Normal', 'Skill', 'Burst'].includes(tal.type) && (tal.icon || tal.videoUrl)
    ), [c.talents])

  useEffect(() => {
    if (!hovered || activeTalents.length <= 1) return
    const id = setInterval(() => setSlide(s => (s + 1) % activeTalents.length), 3000)
    return () => clearInterval(id)
  }, [hovered, activeTalents.length])

  const current     = activeTalents.length > 0 ? activeTalents[slide % activeTalents.length] : null
  const elColor     = ELEMENT_COLORS[c.element] ?? '#888'
  const is5Star     = c.rarity === 5
  const name        = lang === 'pt' ? (c.namePt ?? c.name)
    : lang === 'ja' ? (c.nameJa ?? c.name)
    : lang === 'zh' ? (c.nameZh ?? c.name) : c.name
  const talentName  = current
    ? (lang === 'pt' ? (current.namePt ?? current.name)
      : lang === 'ja' ? (current.nameJa ?? current.name)
      : lang === 'zh' ? (current.nameZh ?? current.name)
      : current.name)
    : ''
  const weaponLabel = t(WEAPON_LABELS[c.weaponType] ?? UI.filter_all)
  const rarityColor = c.rarity === 5 ? 'var(--color-gold)' : '#a78bdb'

  return (
    <Link
      href={`/characters/${c.slug}`}
      id={`character-card-${c.slug}`}
      className={styles.card}
      style={{
        '--el': elColor,
        '--rarity-color': is5Star ? 'var(--color-gold)' : '#8b7bc8',
        '--card-i': Math.min(index, 24),
      } as React.CSSProperties}
      aria-label={`${name} — ${c.element} ${c.weaponType}`}
      data-charname={name}
      data-charslug={c.slug}
      onMouseEnter={() => { setHovered(true); setSlide(0) }}
      onMouseLeave={() => setHovered(false)}
    >
      {/* ── Skill tooltip ── */}
      {hovered && (
        <div className={styles.skillTooltip} aria-hidden="true">

          {/* ── Header ── */}
          <div className={styles.tooltipHeader} style={{ '--el': elColor } as React.CSSProperties}>
            {c.thumbnail && (
              <div className={styles.tooltipHeaderThumb}>
                <Image src={c.thumbnail} alt={name} fill sizes="40px" className={styles.tooltipHeaderThumbImg} />
              </div>
            )}
            <div className={styles.tooltipHeaderInfo}>
              <span className={styles.tooltipHeaderName}>{name}</span>
              <div className={styles.tooltipHeaderMeta}>
                {c.element && (
                  <span
                    className={styles.tooltipHeaderEl}
                    style={{ background: `${elColor}20`, color: elColor, border: `1px solid ${elColor}45` }}
                  >
                    {c.element}
                  </span>
                )}
                {c.weaponType && (
                  <span className={styles.tooltipHeaderWeapon}>
                    {t(WEAPON_LABELS[c.weaponType] ?? UI.weapon_sword)}
                  </span>
                )}
                {c.tier && (
                  <span
                    className={styles.tooltipHeaderTier}
                    style={{ color: TIER_COLOR[c.tier] ?? 'var(--text-muted)', borderColor: `${TIER_COLOR[c.tier] ?? '#888'}40` }}
                  >
                    {c.tier}
                  </span>
                )}
              </div>
              <div className={styles.tooltipHeaderStars} style={{ color: rarityColor }}>
                {'★'.repeat(c.rarity)}
              </div>
            </div>
          </div>

          {/* ── Skill slideshow (stacked cross-fade) ── */}
          {activeTalents.length > 0 && current && (
            <>
              <div className={styles.videoStack}>
                {activeTalents.map((tal, i) => (
                  <div key={tal.type} className={`${styles.videoSlide} ${i === slide % activeTalents.length ? styles.videoSlideActive : ''}`}>
                    {tal.videoUrl ? (
                      <video src={tal.videoUrl} autoPlay loop muted playsInline className={styles.tooltipVideo} />
                    ) : tal.icon ? (
                      <div className={styles.tooltipIconWrap}>
                        <Image src={tal.icon} alt={tal.name} width={80} height={80} style={{ objectFit: 'contain' }} />
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>

              <div className={styles.tooltipInfo}>
                <span className={`${styles.tooltipType} ${TYPE_CLASS[current.type] ?? ''}`}>
                  {TYPE_LABEL[current.type] ?? current.type}
                </span>
                <p className={styles.tooltipName}>{talentName}</p>
              </div>

              {activeTalents.length > 1 && (
                <div className={styles.tooltipDots}>
                  {activeTalents.map((_, i) => (
                    <span
                      key={i}
                      className={`${styles.tooltipDot} ${i === slide % activeTalents.length ? styles.tooltipDotActive : ''}`}
                    />
                  ))}
                </div>
              )}
            </>
          )}

          {/* ── All skills list ── */}
          {activeTalents.length > 0 && (
            <div className={styles.skillList}>
              {activeTalents.map((tal, i) => {
                const tName = lang === 'pt' ? (tal.namePt ?? tal.name)
                  : lang === 'ja' ? (tal.nameJa ?? tal.name)
                  : lang === 'zh' ? (tal.nameZh ?? tal.name)
                  : tal.name
                return (
                  <div key={i} className={`${styles.skillRow} ${i === slide % activeTalents.length ? styles.skillRowActive : ''}`}>
                    <span className={`${styles.skillTag} ${TYPE_CLASS[tal.type] ?? ''}`}>
                      {TYPE_LABEL[tal.type] ?? tal.type}
                    </span>
                    <span className={styles.skillRowName}>{tName}</span>
                  </div>
                )
              })}
            </div>
          )}

        </div>
      )}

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
        <div
          className={styles.elBadge}
          style={{ background: `${elColor}22`, border: `1.5px solid ${elColor}60` }}
          title={c.element}
        >
          <ElementIcon element={c.element} size={14} />
        </div>
      </div>

      {/* Info strip */}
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
}

// ── Filter + grid ─────────────────────────────────────────────────────────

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

  return (
    <div className={styles.page}>
      {/* ── Top filter bar ── */}
      <div className={styles.filterBar}>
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
          {filtered.map((c, index) => (
            <CharacterCardItem key={c.slug} c={c} index={index} />
          ))}
        </div>
      )}
    </div>
  )
}
