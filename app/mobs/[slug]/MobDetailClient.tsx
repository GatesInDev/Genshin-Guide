'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useLanguage } from '@/lib/LanguageContext'
import { UI } from '@/lib/uiStrings'
import type { LangMap } from '@/lib/uiStrings'
import { SkullIcon, GemIcon, ArrowRightIcon } from '@/components/Icons/Icons'
import styles from './mob.module.css'

const RARITY_COLORS: Record<number, string> = {
  5: '#c8aa5a', 4: '#b8a9f0', 3: '#6fb7e0', 2: '#77c472', 1: '#aaa',
}

const TYPE_LABEL: Record<string, LangMap> = {
  boss:   UI.mob_boss,
  weekly: UI.mob_weekly,
  elite:  UI.mob_elite,
  common: UI.mob_common,
  other:  UI.mob_other,
}

interface DropItem    { itemSlug: string; dropRate?: string }
interface DropTier    { tier: string; minLevel?: number; maxLevel?: number; items: DropItem[] }
interface WeeklyPhase { label: string; unlockAR: number; bossMatsCount: string; items: DropItem[] }
interface MobData {
  slug: string; name: string; namePt?: string; nameJa?: string; nameZh?: string
  type: string; region?: string; thumbnail?: string
  description?: string; descriptionPt?: string; descriptionJa?: string; descriptionZh?: string
  drops?: DropTier[]; weeklyPhases?: WeeklyPhase[]
}
interface ItemData { slug: string; name: string; namePt?: string; nameJa?: string; nameZh?: string; rarity?: number; thumbnail?: string; droppedBy?: { mobSlug: string; dropRate: string }[] }

interface Props { mob: MobData; items: ItemData[]; hasTiers: boolean; weeklyPhaseItems: ItemData[] }

export default function MobDetailClient({ mob, items, hasTiers, weeklyPhaseItems }: Props) {
  const { lang, t } = useLanguage()

  function localize(en?: string, pt?: string, ja?: string, zh?: string): string | undefined {
    if (lang === 'pt') return pt ?? en
    if (lang === 'ja') return ja ?? en
    if (lang === 'zh') return zh ?? en
    return en
  }
  const isBoss = mob.type === 'boss' || mob.type === 'weekly'
  const isWeekly = mob.type === 'weekly'
  const typeLabel = TYPE_LABEL[mob.type] ?? TYPE_LABEL.other
  const itemMap      = new Map(items.map(i => [i.slug, i]))
  const phaseItemMap = new Map(weeklyPhaseItems.map(i => [i.slug, i]))

  return (
    <div className={styles.page}>
      {/* ── Hero ── */}
      <div className={`${styles.hero} ${isBoss ? styles.heroBoss : ''}`}>
        <div className="container">
          <Link href="/mobs" className={styles.backLink}>
            <ArrowRightIcon size={14} style={{ transform: 'rotate(180deg)' }} />
            {t(UI.mob_back)}
          </Link>
          <div className={styles.heroInner}>
            <div className={styles.heroImg}>
              {mob.thumbnail ? (
                <Image
                  src={mob.thumbnail}
                  alt={mob.name}
                  width={isBoss ? 120 : 88}
                  height={isBoss ? 120 : 88}
                  className={styles.img}
                  priority
                />
              ) : (
                <div className={styles.imgPlaceholder}><SkullIcon size={40} /></div>
              )}
            </div>
            <div className={styles.heroInfo}>
              <div className={styles.metaRow}>
                <span className={`${styles.typeBadge} ${(styles as any)[`type_${mob.type}`] ?? ''}`}>
                  {t(typeLabel)}
                </span>
                {mob.region && <span className={styles.regionBadge}>{mob.region}</span>}
              </div>
              <h1 className={styles.name}>{localize(mob.name, mob.namePt, mob.nameJa, mob.nameZh)}</h1>
              {mob.description && <p className={`${styles.description} selectable`}>{localize(mob.description, mob.descriptionPt, mob.descriptionJa, mob.descriptionZh)}</p>}
            </div>
          </div>
        </div>
      </div>

      {/* ── Weekly Phases ── */}
      {isWeekly && mob.weeklyPhases && mob.weeklyPhases.length > 0 && (
        <div className="container section">
          <h2 className="page-section-title">{t(UI.mob_phases)}</h2>
          <div className="divider-gold" style={{ margin: 'var(--space-3) 0 var(--space-6)' }} />

          {/* Boss material note */}
          {mob.drops && mob.drops.find(d => d.tier === 'Boss Material') && (
            <div className={styles.bossMatsNote}>
              <span className={styles.bossMatsNoteLabel}>{t(UI.mob_boss_material)}</span>
              <span className={styles.bossMatsNoteSub}>{t(UI.mob_weekly_note)}</span>
              <div className={styles.bossMatsChips}>
                {mob.drops.find(d => d.tier === 'Boss Material')!.items.map((di, i) => {
                  const item = itemMap.get(di.itemSlug)
                  const rc = RARITY_COLORS[item?.rarity ?? 5] ?? '#c8aa5a'
                  return (
                    <Link key={i} href={`/items/${di.itemSlug}`} className={styles.bossMatChip}
                      style={{ '--rc': rc } as React.CSSProperties}>
                      {item?.thumbnail
                        ? <Image src={item.thumbnail} alt={item.name ?? di.itemSlug} width={28} height={28} className={styles.bossMatChipImg} />
                        : <span className={styles.bossMatChipFallback}><GemIcon size={16} /></span>}
                      <span className={styles.bossMatChipName}>{localize(item?.name, item?.namePt, item?.nameJa, item?.nameZh) ?? di.itemSlug}</span>
                    </Link>
                  )
                })}
              </div>
            </div>
          )}

          {/* Phase columns */}
          <div className={styles.phaseGrid} style={{ '--phase-cols': mob.weeklyPhases.length } as React.CSSProperties}>
            {mob.weeklyPhases.map((phase, pi) => (
              <div key={pi} className={styles.phaseCol}>
                <div className={styles.phaseColHeader}>
                  <span className={styles.phaseLabel}>{phase.label}</span>
                  <span className={styles.phaseAR}>AR {phase.unlockAR}+</span>
                  <span className={styles.phaseMats}>{phase.bossMatsCount} {t(UI.mob_mat_abbr)}</span>
                </div>
                <div className={styles.tierItems}>
                  {phase.items.map((di, ii) => {
                    const item = phaseItemMap.get(di.itemSlug)
                    const rc = RARITY_COLORS[item?.rarity ?? 3] ?? '#888'
                    return (
                      <Link key={ii} href={`/items/${di.itemSlug}`} className={styles.dropItem}
                        style={{ '--rc': rc } as React.CSSProperties}>
                        <div className={styles.dropItemRarityBar} />
                        <div className={styles.dropItemInner}>
                          {item?.thumbnail
                            ? <Image src={item.thumbnail} alt={item.name ?? di.itemSlug} width={36} height={36} className={styles.dropItemImg} />
                            : <div className={styles.dropItemImgPlaceholder}><GemIcon size={18} /></div>}
                          <div className={styles.dropItemInfo}>
                            <span className={styles.dropItemName}>{localize(item?.name, item?.namePt, item?.nameJa, item?.nameZh) ?? di.itemSlug}</span>
                            {di.dropRate && <span className={styles.dropItemRate}>{di.dropRate}</span>}
                          </div>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Drops ── */}
      <div className="container section">
        <h2 className="page-section-title">{t(UI.mob_drops)}</h2>
        <div className="divider-gold" style={{ margin: 'var(--space-3) 0 var(--space-6)' }} />

        {hasTiers && mob.drops && mob.drops.length > 0 ? (
          mob.drops.length === 1 ? (
            <FlatDropList tier={mob.drops[0]} itemMap={itemMap} />
          ) : (
            <div className={styles.tierGrid} style={{ '--tier-cols': Math.min(mob.drops.length, 4) } as React.CSSProperties}>
              {mob.drops.map((tier, ti) => (
                <div key={ti} className={styles.tierCol}>
                  <div className={styles.tierColHeader}>
                    <span className={styles.tierLabel}>{tier.tier}</span>
                    {(tier.minLevel != null || tier.maxLevel != null) && (
                      <span className={styles.tierRange}>
                        {tier.minLevel != null && tier.maxLevel != null
                          ? `Lv. ${tier.minLevel}–${tier.maxLevel}`
                          : tier.minLevel != null ? `Lv. ${tier.minLevel}+` : `≤ Lv. ${tier.maxLevel}`}
                      </span>
                    )}
                  </div>
                  <div className={styles.tierItems}>
                    {tier.items.map((di, ii) => {
                      const item = itemMap.get(di.itemSlug)
                      const rc = RARITY_COLORS[item?.rarity ?? 3] ?? '#888'
                      return (
                        <Link key={ii} href={`/items/${di.itemSlug}`} className={styles.dropItem}
                          style={{ '--rc': rc } as React.CSSProperties}>
                          <div className={styles.dropItemRarityBar} />
                          <div className={styles.dropItemInner}>
                            {item?.thumbnail
                              ? <Image src={item.thumbnail} alt={item.name ?? di.itemSlug} width={36} height={36} className={styles.dropItemImg} />
                              : <div className={styles.dropItemImgPlaceholder}><GemIcon size={18} /></div>}
                            <div className={styles.dropItemInfo}>
                              <span className={styles.dropItemName}>{localize(item?.name, item?.namePt, item?.nameJa, item?.nameZh) ?? di.itemSlug}</span>
                              {di.dropRate && <span className={styles.dropItemRate}>{di.dropRate}</span>}
                            </div>
                          </div>
                        </Link>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : !hasTiers && items.length > 0 ? (
          <div className={styles.legacyGrid}>
            {items.map((item) => {
              const drop = item.droppedBy?.find((d) => d.mobSlug === mob.slug)
              const rc = RARITY_COLORS[item.rarity ?? 3] ?? '#888'
              return (
                <Link key={item.slug} href={`/items/${item.slug}`} className={styles.dropItem}
                  style={{ '--rc': rc } as React.CSSProperties}>
                  <div className={styles.dropItemRarityBar} />
                  <div className={styles.dropItemInner}>
                    {item.thumbnail
                      ? <Image src={item.thumbnail} alt={item.name} width={36} height={36} className={styles.dropItemImg} />
                      : <div className={styles.dropItemImgPlaceholder}><GemIcon size={18} /></div>}
                    <div className={styles.dropItemInfo}>
                      <span className={styles.dropItemName}>{localize(item.name, item.namePt, item.nameJa, item.nameZh)}</span>
                      {drop?.dropRate && <span className={styles.dropItemRate}>{drop.dropRate}</span>}
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        ) : (
          <p className={styles.empty}>{t(UI.mob_no_drops)}</p>
        )}
      </div>
    </div>
  )
}

function FlatDropList({
  tier, itemMap,
}: {
  tier: { tier: string; minLevel?: number; maxLevel?: number; items: { itemSlug: string; dropRate?: string }[] }
  itemMap: Map<string, ItemData>
}) {
  const { lang } = useLanguage()
  function localize(en?: string, pt?: string, ja?: string, zh?: string) {
    if (lang === 'pt') return pt ?? en
    if (lang === 'ja') return ja ?? en
    if (lang === 'zh') return zh ?? en
    return en
  }
  return (
    <div>
      <p className={styles.singleTierLabel}>{tier.tier}</p>
      <div className={styles.legacyGrid}>
        {tier.items.map((di, i) => {
          const item = itemMap.get(di.itemSlug)
          const rc = RARITY_COLORS[item?.rarity ?? 3] ?? '#888'
          return (
            <Link key={i} href={`/items/${di.itemSlug}`} className={styles.dropItem}
              style={{ '--rc': rc } as React.CSSProperties}>
              <div className={styles.dropItemRarityBar} />
              <div className={styles.dropItemInner}>
                {item?.thumbnail
                  ? <Image src={item.thumbnail} alt={item.name ?? di.itemSlug} width={36} height={36} className={styles.dropItemImg} />
                  : <div className={styles.dropItemImgPlaceholder}><GemIcon size={18} /></div>}
                <div className={styles.dropItemInfo}>
                  <span className={styles.dropItemName}>{localize(item?.name, item?.namePt, item?.nameJa, item?.nameZh) ?? di.itemSlug}</span>
                  {di.dropRate && <span className={styles.dropItemRate}>{di.dropRate}</span>}
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
