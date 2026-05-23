'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useLanguage } from '@/lib/LanguageContext'
import { UI } from '@/lib/uiStrings'
import type { LangMap } from '@/lib/uiStrings'
import styles from './CharSkillChip.module.css'

type TalentPreview = { type: string; name: string; namePt?: string; nameJa?: string; nameZh?: string; icon?: string; videoUrl?: string }

const ELEMENT_COLORS: Record<string, string> = {
  Pyro: '#ef7a40', Hydro: '#31a2f4', Anemo: '#4ec99a',
  Geo: '#c8a835', Electro: '#a176d1', Cryo: '#7cc9e5', Dendro: '#79c41e',
}

const TYPE_CLASS: Record<string, string> = {
  Normal: styles.talentNormal, Skill: styles.talentSkill, Burst: styles.talentBurst,
}

const WEAPON_LABELS: Record<string, LangMap> = {
  Sword: UI.weapon_sword, Claymore: UI.weapon_claymore, Polearm: UI.weapon_polearm,
  Bow: UI.weapon_bow, Catalyst: UI.weapon_catalyst,
}

const TIER_COLOR: Record<string, string> = {
  S: '#ef7a40', A: '#c8a85a', B: '#4ec99a', C: '#8e8e9a',
}

interface Props {
  slug: string
  displayName: string
  thumbnail?: string
  element?: string
  rarity?: number
  weaponType?: string
  tier?: string
  talents?: TalentPreview[]
}

export default function CharSkillChip({ slug, displayName, thumbnail, element, rarity, weaponType, tier, talents }: Props) {
  const { lang, t } = useLanguage()
  const [hovered, setHovered] = useState(false)
  const [slide, setSlide]     = useState(0)

  const TYPE_LABEL: Record<string, string> = {
    Normal: t(UI.talent_normal), Skill: t(UI.talent_skill), Burst: t(UI.talent_burst),
  }

  const activeTalents = useMemo(() =>
    (talents ?? []).filter(t =>
      ['Normal', 'Skill', 'Burst'].includes(t.type) && (t.icon || t.videoUrl)
    ), [talents])

  useEffect(() => {
    if (!hovered || activeTalents.length <= 1) return
    const id = setInterval(() => setSlide(s => (s + 1) % activeTalents.length), 3000)
    return () => clearInterval(id)
  }, [hovered, activeTalents.length])

  const current    = activeTalents.length > 0 ? activeTalents[slide % activeTalents.length] : null
  const elColor    = ELEMENT_COLORS[element ?? ''] ?? '#888'
  const talentName = current
    ? (lang === 'pt' ? (current.namePt ?? current.name)
      : lang === 'ja' ? (current.nameJa ?? current.name)
      : lang === 'zh' ? (current.nameZh ?? current.name)
      : current.name)
    : ''

  const rarityColor = rarity === 5 ? 'var(--color-gold)' : rarity === 4 ? '#a78bdb' : 'var(--text-muted)'

  return (
    <Link
      href={`/characters/${slug}`}
      className={styles.chip}
      style={{ '--el': elColor } as React.CSSProperties}
      data-charslug={slug}
      data-charname={displayName}
      onMouseEnter={() => { setHovered(true); setSlide(0) }}
      onMouseLeave={() => setHovered(false)}
    >
      {thumbnail && (
        <Image src={thumbnail} alt={displayName} width={40} height={40} className={styles.thumb} />
      )}
      <span className={styles.name}>{displayName}</span>

      {hovered && (
        <div className={styles.tooltip} aria-hidden="true">

          {/* ── Header ── */}
          <div className={styles.header} style={{ '--el': elColor } as React.CSSProperties}>
            {thumbnail && (
              <div className={styles.headerThumb}>
                <Image src={thumbnail} alt={displayName} fill sizes="40px" className={styles.headerThumbImg} />
              </div>
            )}
            <div className={styles.headerInfo}>
              <span className={styles.headerName}>{displayName}</span>
              <div className={styles.headerMeta}>
                {element && (
                  <span
                    className={styles.headerEl}
                    style={{ background: `${elColor}20`, color: elColor, border: `1px solid ${elColor}45` }}
                  >
                    {element}
                  </span>
                )}
                {weaponType && (
                  <span className={styles.headerWeapon}>
                    {t(WEAPON_LABELS[weaponType] ?? UI.weapon_sword)}
                  </span>
                )}
                {tier && (
                  <span
                    className={styles.headerTier}
                    style={{ color: TIER_COLOR[tier] ?? 'var(--text-muted)', borderColor: `${TIER_COLOR[tier] ?? '#888'}40` }}
                  >
                    {tier}
                  </span>
                )}
              </div>
              {rarity && (
                <div className={styles.headerStars} style={{ color: rarityColor }}>
                  {'★'.repeat(rarity)}
                </div>
              )}
            </div>
          </div>

          {/* ── Skill slideshow (stacked cross-fade) ── */}
          {activeTalents.length > 0 && current && (
            <>
              <div className={styles.videoStack}>
                {activeTalents.map((tal, i) => (
                  <div key={tal.type} className={`${styles.videoSlide} ${i === slide % activeTalents.length ? styles.videoSlideActive : ''}`}>
                    {tal.videoUrl ? (
                      <video src={tal.videoUrl} autoPlay loop muted playsInline className={styles.video} />
                    ) : tal.icon ? (
                      <div className={styles.iconWrap}>
                        <Image src={tal.icon} alt={tal.name} width={80} height={80} style={{ objectFit: 'contain' }} />
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>

              <div className={styles.info}>
                <span className={`${styles.type} ${TYPE_CLASS[current.type] ?? ''}`}>
                  {TYPE_LABEL[current.type] ?? current.type}
                </span>
                <p className={styles.talentName}>{talentName}</p>
              </div>

              {activeTalents.length > 1 && (
                <div className={styles.dots}>
                  {activeTalents.map((_, i) => (
                    <span
                      key={i}
                      className={`${styles.dot} ${i === slide % activeTalents.length ? styles.dotActive : ''}`}
                    />
                  ))}
                </div>
              )}
            </>
          )}

          {/* ── All skills list ── */}
          {activeTalents.length > 0 && (
            <div className={styles.skillList}>
              {activeTalents.map((t, i) => {
                const tName = lang === 'pt' ? (t.namePt ?? t.name)
                  : lang === 'ja' ? (t.nameJa ?? t.name)
                  : lang === 'zh' ? (t.nameZh ?? t.name)
                  : t.name
                return (
                  <div key={i} className={`${styles.skillRow} ${i === slide % activeTalents.length ? styles.skillRowActive : ''}`}>
                    <span className={`${styles.skillTag} ${TYPE_CLASS[t.type] ?? ''}`}>
                      {TYPE_LABEL[t.type] ?? t.type}
                    </span>
                    <span className={styles.skillRowName}>{tName}</span>
                  </div>
                )
              })}
            </div>
          )}

        </div>
      )}
    </Link>
  )
}
