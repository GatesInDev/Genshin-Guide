'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRef, useState, useEffect, useCallback } from 'react'
import { useLanguage } from '@/lib/LanguageContext'
import styles from './ItemChip.module.css'

export interface ItemData {
  kind: 'weapon' | 'artifact' | 'item'
  slug: string
  name: string
  namePt?: string
  rarity?: number
  thumbnail?: string
  // Weapon-specific
  weaponType?: string
  baseAtk?: number
  maxAtk?: number
  subStat?: string
  subStatValue?: string
  passive?: string
  passivePt?: string
  // Artifact-specific
  set2Bonus?: string
  set2BonusPt?: string
  set4Bonus?: string
  set4BonusPt?: string
  domain?: string
  // Item-specific
  description?: string
  descriptionPt?: string
  droppedBy?: {
    mob: { name: string; namePt?: string; thumbnail?: string }
    dropRate: string
  }[]
}

interface Props {
  name: string
  index: number
  item?: ItemData   // undefined = not registered
  inlineMode?: boolean
  qty?: string      // for inline mode format Mqtyx
}

const RARITY_COLOR: Record<number, string> = {
  5: '#c8a85a', 4: '#8b7bc8', 3: '#5b8dee', 2: '#4ec99a', 1: '#888',
}

export default function ItemChip({ name, index, item, inlineMode, qty }: Props) {
  const { lang, t } = useLanguage()
  const chipRef = useRef<HTMLDivElement>(null)
  const [tooltipStyle, setTooltipStyle] = useState<React.CSSProperties>({})

  const computeTooltip = useCallback(() => {
    if (!chipRef.current) return
    const rect = chipRef.current.getBoundingClientRect()
    const spaceAbove = rect.top
    const spaceRight = window.innerWidth - rect.right
    const style: React.CSSProperties = {}

    // Vertical: prefer above, fall back to below
    if (spaceAbove > 240) {
      style.bottom = window.innerHeight - rect.top + 8
      style.top = 'auto'
    } else {
      style.top = rect.bottom + 8
      style.bottom = 'auto'
    }

    // Horizontal: prefer left-aligned to chip, flip right if near edge
    if (spaceRight < 320) {
      style.right = window.innerWidth - rect.right
      style.left = 'auto'
    } else {
      style.left = rect.left
      style.right = 'auto'
    }

    setTooltipStyle(style)
  }, [])

  const rarityColor = item ? (RARITY_COLOR[item.rarity ?? 3] ?? '#888') : undefined
  const displayName = item ? (lang === 'pt' && item.namePt ? item.namePt : item.name) : name

  if (!item) {
    return (
      <p className={styles.plainItem}>
        <span className={styles.itemIdx}>{index + 1}</span>
        {name}
      </p>
    )
  }

  const href = item.kind === 'weapon' ? `/weapons#weapon-${item.slug}` 
             : item.kind === 'artifact' ? `/artifacts#artifact-${item.slug}`
             : `/items#item-${item.slug}`
             
  const linkLabel = item.kind === 'weapon' ? t('Ver na aba de Armas →', 'View in Weapons tab →')
                  : item.kind === 'artifact' ? t('Ver na aba de Artefatos →', 'View in Artifacts tab →')
                  : ''

  return (
    <div
      ref={chipRef}
      className={styles.chipWrap}
      onMouseEnter={computeTooltip}
      onFocus={computeTooltip}
    >
      <Link
        href={href}
        className={`${styles.chip} ${inlineMode ? styles.chipInline : ''}`}
        style={{ '--rarity': rarityColor } as React.CSSProperties}
        aria-label={displayName}
      >
        {inlineMode ? (
          <div className={styles.inlineMatWrap}>
            {qty && <span className={styles.inlineMatQty}>{qty}x</span>}
            {item.thumbnail ? (
              <Image src={item.thumbnail} alt={displayName} width={20} height={20} className={styles.inlineMatImg} />
            ) : (
              <span className={styles.inlineMatText}>{displayName}</span>
            )}
          </div>
        ) : (
          <>
            {/* Thumbnail */}
            <div className={styles.thumbWrap}>
              {item.thumbnail ? (
                <Image src={item.thumbnail} alt={displayName} fill sizes="48px" className={styles.thumb} />
              ) : (
                <div className={styles.thumbPlaceholder}>
                  <span>{item.kind === 'artifact' ? '◈' : item.kind === 'item' ? '💎' : '⚔'}</span>
                </div>
              )}
              <span className={styles.rarityBar} style={{ background: rarityColor }} />
            </div>

            {/* Name + meta */}
            <div className={styles.chipInfo}>
              <span className={styles.idx}>{index + 1}</span>
              <div>
                <span className={styles.itemName}>{displayName}</span>
                <span className={styles.itemMeta}>
                  {item.rarity}★
                  {item.kind === 'weapon' && item.weaponType && ` · ${item.weaponType}`}
                  {item.kind === 'weapon' && item.subStat && ` · ${item.subStat}`}
                  {item.kind === 'artifact' && ` · Set`}
                  {item.kind === 'item' && ` · Material`}
                </span>
              </div>
            </div>
          </>
        )}

        {/* TOOLTIP */}
        <div
          className={styles.tooltip}
          role="tooltip"
          style={tooltipStyle}
        >
          {item.thumbnail && (
            <div className={styles.tooltipThumb}>
              <Image src={item.thumbnail} alt={displayName} fill sizes="80px" className={styles.thumb} />
              <span className={styles.tooltipRarityBar} style={{ background: rarityColor }} />
            </div>
          )}
          <div className={styles.tooltipContent}>
            <div className={styles.tooltipName}>{displayName}</div>
            {item.namePt && lang === 'en' && item.namePt !== item.name && (
              <div className={styles.tooltipAltName}>{item.namePt}</div>
            )}
            <div className={styles.tooltipMeta}>
              {item.rarity}★{item.kind === 'weapon' && item.weaponType && ` · ${item.weaponType}`}
            </div>

            {/* Weapon stats */}
            {item.kind === 'weapon' && (
              <div className={styles.tooltipStats}>
                {item.baseAtk && (
                  <div className={styles.tooltipStat}>
                    <span>{t('ATK Base', 'ATK Base')}</span><span>{item.baseAtk}</span>
                  </div>
                )}
                {item.maxAtk && (
                  <div className={styles.tooltipStat}>
                    <span>{t('ATK Máx (Lv.90)', 'ATK Max (Lv.90)')}</span><span>{item.maxAtk}</span>
                  </div>
                )}
                {item.subStat && (
                  <div className={styles.tooltipStat}>
                    <span>{item.subStat}</span><span>{item.subStatValue}</span>
                  </div>
                )}
              </div>
            )}

            {/* Artifact bonuses */}
            {item.kind === 'artifact' && (
              <div className={styles.tooltipBonuses}>
                {(item.set2BonusPt ?? item.set2Bonus) && (
                  <div className={styles.tooltipBonus}>
                    <span className={styles.tooltipBonusLabel}>2pc</span>
                    <span>{t(item.set2BonusPt, item.set2Bonus)}</span>
                  </div>
                )}
                {(item.set4BonusPt ?? item.set4Bonus) && (
                  <div className={styles.tooltipBonus}>
                    <span className={styles.tooltipBonusLabel}>4pc</span>
                    <span>{t(item.set4BonusPt, item.set4Bonus)}</span>
                  </div>
                )}
              </div>
            )}

            {/* Item description/lore & Drops */}
            {item.kind === 'item' && (
              <>
                {(item.descriptionPt || item.description) && (
                  <p className={styles.tooltipPassive} style={{ marginTop: 'var(--space-2)' }}>
                    {t(item.descriptionPt, item.description)}
                  </p>
                )}
                {item.droppedBy && item.droppedBy.length > 0 && (
                  <div className={styles.tooltipDrops}>
                    <div className={styles.tooltipDropsTitle}>{t('Obtido de', 'Dropped by')}</div>
                    {item.droppedBy.map((drop, i) => (
                      <div key={i} className={styles.tooltipDropRow}>
                        <div className={styles.dropMob}>
                          {drop.mob.thumbnail && <Image src={drop.mob.thumbnail} alt={drop.mob.name} width={24} height={24} className={styles.dropMobImage} />}
                          <span className={styles.dropMobName}>{t(drop.mob.namePt, drop.mob.name)}</span>
                        </div>
                        <span className={styles.dropRate}>{drop.dropRate}</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {linkLabel && <span className={styles.tooltipLink}>{linkLabel}</span>}
          </div>
        </div>
      </Link>
    </div>
  )
}
