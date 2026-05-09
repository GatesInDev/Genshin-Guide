'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createPortal } from 'react-dom'
import { useRef, useState, useEffect } from 'react'
import { useLanguage } from '@/lib/LanguageContext'
import { UI } from '@/lib/uiStrings'
import { GemIcon, SwordIcon, ArtifactIcon } from '@/components/Icons/Icons'
import { RichText } from '@/lib/richText'
import styles from './ItemChip.module.css'

export interface ItemData {
  kind: 'weapon' | 'artifact' | 'item'
  slug: string
  name: string
  namePt?: string
  nameJa?: string
  nameZh?: string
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
  descriptionJa?: string
  descriptionZh?: string
  droppedBy?: {
    mob: { name: string; namePt?: string; nameJa?: string; nameZh?: string; thumbnail?: string }
    dropRate: string
  }[]
}

interface Props {
  name: string
  index: number
  item?: ItemData
  inlineMode?: boolean
  qty?: string
}

const RARITY_COLOR: Record<number, string> = {
  5: '#c8a85a', 4: '#8b7bc8', 3: '#5b8dee', 2: '#4ec99a', 1: '#888',
}

export default function ItemChip({ name, index, item, inlineMode, qty }: Props) {
  const { lang, t } = useLanguage()
  const router = useRouter()
  const chipRef = useRef<HTMLDivElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)
  const lastPointerType = useRef<string>('')
  const [isHovered, setIsHovered] = useState(false)
  const [tooltipOpen, _setTooltipOpen] = useState(false)
  const tooltipOpenRef = useRef(false)
  const [mounted, setMounted] = useState(false)

  function setTooltipOpen(val: boolean) {
    tooltipOpenRef.current = val
    _setTooltipOpen(val)
  }

  useEffect(() => { setMounted(true) }, [])

  function computeTooltip() {
    const chip = chipRef.current
    const tip = tooltipRef.current
    if (!chip || !tip) return
    const rect = chip.getBoundingClientRect()
    const vw = window.innerWidth

    if (vw <= 640) {
      const margin = 20
      tip.style.width = `${vw - margin * 2}px`
      tip.style.left = `${margin}px`
      tip.style.right = 'auto'
    } else {
      const w = Math.max(rect.width, 350)
      tip.style.width = `${w}px`
      if (rect.left + w > vw - 8) {
        tip.style.right = `${vw - rect.right}px`
        tip.style.left = 'auto'
      } else {
        tip.style.left = `${rect.left}px`
        tip.style.right = 'auto'
      }
    }

    if (rect.top > 240) {
      tip.style.bottom = `${window.innerHeight - rect.top + 8}px`
      tip.style.top = 'auto'
    } else {
      tip.style.top = `${rect.bottom + 8}px`
      tip.style.bottom = 'auto'
    }
  }

  function handleMouseEnter() {
    computeTooltip()
    setIsHovered(true)
  }

  function handleMouseLeave() {
    setIsHovered(false)
  }

  // Close touch tooltip when clicking outside
  useEffect(() => {
    if (!tooltipOpen) return
    function onOutside(e: PointerEvent) {
      const inChip = chipRef.current?.contains(e.target as Node)
      const inTooltip = tooltipRef.current?.contains(e.target as Node)
      if (!inChip && !inTooltip) setTooltipOpen(false)
    }
    document.addEventListener('pointerdown', onOutside)
    return () => document.removeEventListener('pointerdown', onOutside)
  }, [tooltipOpen])

  const rarityColor = item ? (RARITY_COLOR[item.rarity ?? 3] ?? '#888') : undefined

  function getDisplayName(): string {
    if (!item) return name
    if (lang === 'pt') return item.namePt ?? item.name
    if (lang === 'ja') return item.nameJa ?? item.name
    if (lang === 'zh') return item.nameZh ?? item.name
    return item.name
  }
  const displayName = getDisplayName()

  if (!item) {
    return (
      <p className={styles.plainItem}>
        <span className={styles.itemIdx}>{index + 1}</span>
        {name}
      </p>
    )
  }

  const href = item.kind === 'weapon'   ? `/weapons/${item.slug}`
             : item.kind === 'artifact' ? `/artifacts/${item.slug}`
             : `/items/${item.slug}`

  const linkLabel = item.kind === 'weapon'   ? t(UI.chip_view_weapon)
                  : item.kind === 'artifact' ? t(UI.chip_view_set)
                  : t(UI.chip_view_item)

  function handleChipClick(e: React.MouseEvent<HTMLAnchorElement>) {
    const pt = (e.nativeEvent as PointerEvent).pointerType || lastPointerType.current
    if (pt === 'touch' && !tooltipOpenRef.current) {
      e.preventDefault()
      computeTooltip()
      setTooltipOpen(true)
    }
  }

  function handleTooltipClick(e: React.MouseEvent) {
    e.stopPropagation()
    setTooltipOpen(false)
    router.push(href)
  }

  const tooltipVisible = isHovered || tooltipOpen

  const tooltipEl = (
    <div
      ref={tooltipRef}
      className={`${styles.tooltip} ${tooltipVisible ? styles.tooltipVisible : ''} ${tooltipOpen ? styles.tooltipOpen : ''}`}
      role="tooltip"
      onClick={handleTooltipClick}
    >
      {item.thumbnail && (
        <div className={styles.tooltipThumb}>
          <Image src={item.thumbnail} alt={displayName} fill sizes="80px" className={styles.thumb} />
          <span className={styles.tooltipRarityBar} style={{ background: rarityColor }} />
        </div>
      )}
      <div className={styles.tooltipContent}>
        <div className={styles.tooltipName}>{displayName}</div>
        {displayName !== item.name && (
          <div className={styles.tooltipAltName}>{item.name}</div>
        )}
        <div className={styles.tooltipMeta}>
          {item.rarity}★{item.kind === 'weapon' && item.weaponType && ` · ${item.weaponType}`}
        </div>

        {item.kind === 'weapon' && (
          <div className={styles.tooltipStats}>
            {item.maxAtk && (
              <div className={styles.tooltipStat}>
                <span>{t(UI.chip_atk_max)}</span><span>{item.maxAtk}</span>
              </div>
            )}
            {item.subStat && (
              <div className={styles.tooltipStat}>
                <span>{item.subStat}</span><span>{item.subStatValue}</span>
              </div>
            )}
          </div>
        )}

        {item.kind === 'weapon' && (item.passivePt ?? item.passive) && (() => {
          const passive = lang === 'pt' ? (item.passivePt ?? item.passive) : item.passive
          const colonIdx = passive?.indexOf(':') ?? -1
          const passiveName = colonIdx > -1 ? passive!.slice(0, colonIdx).trim() : null
          const passiveDesc = colonIdx > -1 ? passive!.slice(colonIdx + 1).trim() : passive
          return (
            <div className={styles.tooltipBonuses}>
              <div className={styles.tooltipBonus}>
                {passiveName && <span className={styles.tooltipPassiveName}>{passiveName}</span>}
                <span><RichText text={passiveDesc} /></span>
              </div>
            </div>
          )
        })()}

        {item.kind === 'artifact' && (
          <div className={styles.tooltipBonuses}>
            {(item.set2BonusPt ?? item.set2Bonus) && (
              <div className={styles.tooltipBonus}>
                <span className={styles.tooltipBonusLabel}>2pc</span>
                <span><RichText text={t(item.set2BonusPt, item.set2Bonus)} /></span>
              </div>
            )}
            {(item.set4BonusPt ?? item.set4Bonus) && (
              <div className={styles.tooltipBonus}>
                <span className={styles.tooltipBonusLabel}>4pc</span>
                <span><RichText text={t(item.set4BonusPt, item.set4Bonus)} /></span>
              </div>
            )}
          </div>
        )}

        {item.kind === 'item' && (
          <>
            {(item.description || item.descriptionPt || item.descriptionJa || item.descriptionZh) && (
              <p className={styles.tooltipPassive} style={{ marginTop: 'var(--space-2)' }}>
                <RichText text={lang === 'pt' ? (item.descriptionPt ?? item.description)
                  : lang === 'ja' ? (item.descriptionJa ?? item.description)
                  : lang === 'zh' ? (item.descriptionZh ?? item.description)
                  : item.description} />
              </p>
            )}
            {item.droppedBy && item.droppedBy.length > 0 && (
              <div className={styles.tooltipDrops}>
                <div className={styles.tooltipDropsTitle}>{t(UI.chip_dropped_by)}</div>
                {item.droppedBy.slice(0, 3).map((drop, i) => (
                  <div key={i} className={styles.tooltipDropRow}>
                    <div className={styles.dropMob}>
                      {drop.mob.thumbnail && <Image src={drop.mob.thumbnail} alt={drop.mob.name} width={24} height={24} className={styles.dropMobImage} />}
                      <span className={styles.dropMobName}>
                        {lang === 'pt' ? (drop.mob.namePt ?? drop.mob.name)
                          : lang === 'ja' ? (drop.mob.nameJa ?? drop.mob.name)
                          : lang === 'zh' ? (drop.mob.nameZh ?? drop.mob.name)
                          : drop.mob.name}
                      </span>
                    </div>
                    <span className={styles.dropRate}>{drop.dropRate}</span>
                  </div>
                ))}
                {item.droppedBy.length > 3 && (
                  <div className={styles.dropMoreBadge}>
                    +{item.droppedBy.length - 3} {t(UI.chip_more)}
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {linkLabel && <span className={styles.tooltipLink}>{linkLabel}</span>}
      </div>
    </div>
  )

  return (
    <>
      <div
        ref={chipRef}
        className={styles.chipWrap}
        onPointerDown={(e) => { lastPointerType.current = e.pointerType }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={computeTooltip}
      >
        <Link
          href={href}
          className={`${styles.chip} ${inlineMode ? styles.chipInline : ''}`}
          style={{ '--rarity': rarityColor } as React.CSSProperties}
          aria-label={displayName}
          onClick={handleChipClick}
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
              <div className={styles.thumbWrap}>
                {item.thumbnail ? (
                  <Image src={item.thumbnail} alt={displayName} fill sizes="48px" className={styles.thumb} />
                ) : (
                  <div className={styles.thumbPlaceholder}>
                    {item.kind === 'artifact' ? <ArtifactIcon size={20} /> : item.kind === 'item' ? <GemIcon size={20} /> : <SwordIcon size={20} />}
                  </div>
                )}
                <span className={styles.rarityBar} style={{ background: rarityColor }} />
                {qty && <span className={styles.qtyBadge}>×{qty}</span>}
              </div>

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
        </Link>
      </div>

      {mounted && createPortal(tooltipEl, document.body)}
    </>
  )
}
