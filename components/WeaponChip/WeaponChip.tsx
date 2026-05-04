'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useLanguage } from '@/lib/LanguageContext'
import { UI } from '@/lib/uiStrings'
import { RichText } from '@/lib/richText'
import styles from './WeaponChip.module.css'

interface WeaponData {
  slug: string
  name: string
  type: string
  rarity: number
  baseAtk?: number
  maxAtk?: number
  subStat?: string
  subStatValue?: string
  passive?: string
  passivePt?: string
  thumbnail?: string
}

interface Props {
  name: string
  index: number
  weapon?: WeaponData // undefined = not registered yet
}

const RARITY_COLOR: Record<number, string> = {
  5: '#c8a85a', 4: '#8b7bc8', 3: '#5b8dee', 2: '#4ec99a', 1: '#888',
}

export default function WeaponChip({ name, index, weapon }: Props) {
  const { t } = useLanguage()
  const rarityColor = weapon ? (RARITY_COLOR[weapon.rarity] ?? '#888') : undefined

  if (!weapon) {
    // Not registered — plain text row
    return (
      <p className={styles.plainItem}>
        <span className={styles.itemIdx}>{index + 1}</span>
        {name}
      </p>
    )
  }

  return (
    <Link
      href={`/weapons#weapon-${weapon.slug}`}
      className={styles.chip}
      style={{ '--rarity': rarityColor } as React.CSSProperties}
    >
      {/* Thumbnail */}
      <div className={styles.thumbWrap}>
        {weapon.thumbnail ? (
          <Image
            src={weapon.thumbnail}
            alt={weapon.name}
            fill
            sizes="48px"
            className={styles.thumb}
          />
        ) : (
          <div className={styles.thumbPlaceholder} />
        )}
        <span className={styles.rarityBar} style={{ background: rarityColor }} />
      </div>

      {/* Name + basic info */}
      <div className={styles.chipInfo}>
        <span className={styles.idx}>{index + 1}</span>
        <div>
          <span className={styles.weaponName}>{weapon.name}</span>
          <span className={styles.weaponMeta}>
            {weapon.type}
            {weapon.subStat && ` · ${weapon.subStat}`}
          </span>
        </div>
      </div>

      {/* Hover tooltip */}
      <div className={styles.tooltip} role="tooltip">
        {weapon.thumbnail && (
          <div className={styles.tooltipThumb}>
            <Image src={weapon.thumbnail} alt={weapon.name} fill sizes="80px" className={styles.thumb} />
          </div>
        )}
        <div className={styles.tooltipContent}>
          <div className={styles.tooltipName}>{weapon.name}</div>
          <div className={styles.tooltipMeta}>{weapon.rarity}★ {weapon.type}</div>
          <div className={styles.tooltipStats}>
            {weapon.baseAtk && (
              <div className={styles.tooltipStat}>
                <span>ATK Base</span>
                <span>{weapon.baseAtk}</span>
              </div>
            )}
            {weapon.maxAtk && (
              <div className={styles.tooltipStat}>
                <span>ATK Máx</span>
                <span>{weapon.maxAtk}</span>
              </div>
            )}
            {weapon.subStat && (
              <div className={styles.tooltipStat}>
                <span>{weapon.subStat}</span>
                <span>{weapon.subStatValue}</span>
              </div>
            )}
          </div>
          {(weapon.passivePt ?? weapon.passive) && (
            <div className={styles.tooltipPassiveBlock}>
              <span className={styles.tooltipPassiveLabel}>{t(UI.weapon_passive)}</span>
              <p className={styles.tooltipPassive}><RichText text={weapon.passivePt ?? weapon.passive} /></p>
            </div>
          )}
          <span className={styles.tooltipLink}>Ver na aba de Armas →</span>
        </div>
      </div>
    </Link>
  )
}
