'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useSettings } from '@/lib/SettingsContext'
import { useLanguage } from '@/lib/LanguageContext'
import { getGenshinDayGroup, GROUP_DAYS_PT, GROUP_DAYS_EN, GROUP_DAYS_JA, GROUP_DAYS_ZH } from '@/lib/genshinDay'
import { UI } from '@/lib/uiStrings'
import type { LangMap } from '@/lib/uiStrings'
import { ArrowRightIcon, GemIcon, ArtifactIcon } from '@/components/Icons/Icons'
import styles from './domain.module.css'

const TYPE_LABEL: Record<string, LangMap> = {
  artifacts:        UI.domain_artifacts,
  talent:           UI.domain_talent,
  weapon_ascension: UI.domain_weapons_asc,
  trounce:          UI.domain_trounce,
  one_time:         UI.domain_one_time,
}

const TYPE_COLOR: Record<string, string> = {
  artifacts:        '#c8a85a',
  talent:           '#5b8dee',
  weapon_ascension: '#4ec99a',
  trounce:          '#ef7a40',
  one_time:         '#8892a8',
}

interface DropEntry {
  slug: string; name: string; namePt?: string; nameJa?: string; nameZh?: string
  thumbnail?: string; kind: 'item' | 'artifact'
}

interface WeeklyGroup {
  group: number; label?: string; drops: { itemSlug: string }[]
}

interface Phase {
  levelName: string; requiredAR?: number; recommendLevel?: number
  drops?: { itemSlug: string }[]
}

interface DomainData {
  slug: string; name: string; namePt?: string; nameJa?: string; nameZh?: string
  thumbnail?: string; region?: string
  description?: string; descriptionPt?: string; descriptionJa?: string; descriptionZh?: string
  types?: string[]; unlockLevels?: Phase[]; weeklyGroups?: WeeklyGroup[]
}

interface Props {
  domain: DomainData
  dropIndex: Record<string, DropEntry>
  accentColor: string
}

export default function DomainDetailClient({ domain, dropIndex, accentColor }: Props) {
  const { utcOffset } = useSettings()
  const { lang, t } = useLanguage()

  function localize(en?: string, pt?: string, ja?: string, zh?: string): string | undefined {
    if (lang === 'pt') return pt ?? en
    if (lang === 'ja') return ja ?? en
    if (lang === 'zh') return zh ?? en
    return en
  }

  const isRotating = (domain.types ?? []).some(tp => ['talent', 'weapon_ascension'].includes(tp))
  const weeklyGroups: WeeklyGroup[] = domain.weeklyGroups ?? []
  const hasSchedule = isRotating && weeklyGroups.some(g => g.drops.length > 0)

  const dayGroup = getGenshinDayGroup(utcOffset)
  const todayGroups = dayGroup === 'all'
    ? weeklyGroups.filter(g => g.drops.length > 0)
    : weeklyGroups.filter(g => g.group === dayGroup && g.drops.length > 0)

  function dayLabel(idx: 0 | 1 | 2): string {
    if (lang === 'pt') return GROUP_DAYS_PT[idx]
    if (lang === 'ja') return GROUP_DAYS_JA[idx]
    if (lang === 'zh') return GROUP_DAYS_ZH[idx]
    return GROUP_DAYS_EN[idx]
  }

  function DropChip({ drop, idx }: { drop: { itemSlug: string }; idx: number }) {
    const entry = dropIndex[drop.itemSlug]
    const href = !entry ? '#' : entry.kind === 'artifact' ? `/artifacts/${entry.slug}` : `/items/${entry.slug}`
    return (
      <Link href={href} className={styles.dropChip}>
        {entry?.thumbnail ? (
          <Image src={entry.thumbnail} alt={entry.name} width={28} height={28} className={styles.dropImg} />
        ) : (
          <div className={styles.dropImgPlaceholder}>{entry?.kind === 'artifact' ? <ArtifactIcon size={18} /> : <GemIcon size={18} />}</div>
        )}
        <span className={styles.dropName}>{localize(entry?.name, entry?.namePt, entry?.nameJa, entry?.nameZh) ?? drop.itemSlug}</span>
      </Link>
    )
  }

  return (
    <div className={styles.page}>

      {/* ── HERO ── */}
      <section className={styles.hero} style={{ '--accent': accentColor } as React.CSSProperties}>
        <div className={styles.heroBg} aria-hidden="true" />
        <div className={`${styles.heroInner} container`}>
          <Link href="/domains" className={styles.back}>
            <ArrowRightIcon size={14} style={{ transform: 'rotate(180deg)' }} />
            {t(UI.domain_back)}
          </Link>

          <div className={styles.heroContent}>
            {domain.thumbnail && (
              <div className={styles.iconWrap}>
                <Image src={domain.thumbnail} alt={domain.name} fill sizes="100px" className={styles.icon} />
                <div className={styles.accentBar} />
              </div>
            )}

            <div className={styles.heroInfo}>
              <div className={styles.topRow}>
                {domain.region && <span className={styles.regionBadge}>{domain.region}</span>}
                {(domain.types ?? []).map((type: string) => (
                  <span key={type} className={styles.typeBadge} style={{ borderColor: `${TYPE_COLOR[type] ?? '#888'}50`, color: TYPE_COLOR[type] ?? 'var(--text-muted)' }}>
                    {TYPE_LABEL[type] ? t(TYPE_LABEL[type]) : type}
                  </span>
                ))}
              </div>
              <h1 className={styles.name}>{localize(domain.name, domain.namePt, domain.nameJa, domain.nameZh)}</h1>
              {domain.description && <p className={`${styles.description} selectable`}>{localize(domain.description, domain.descriptionPt, domain.descriptionJa, domain.descriptionZh)}</p>}
            </div>
          </div>
        </div>
      </section>

      {/* ── TODAY'S DROPS ── */}
      {hasSchedule && (
        <div className="container" style={{ paddingTop: 'var(--space-10)' }}>
          <div className={styles.todayCard}>
            <div className={styles.todayHeader}>
              <div className={styles.todayPulse} />
              <h2 className={styles.todayTitle}>
                {dayGroup === 'all' ? t(UI.domain_avail_today_sun) : t(UI.domain_todays_drops)}
              </h2>
              <span className={styles.todayDay}>
                {dayGroup === 'all'
                  ? t(UI.domain_all_groups)
                  : dayLabel(dayGroup)}
              </span>
            </div>
            {todayGroups.length > 0 ? todayGroups.map((group, i) => (
              <div key={i}>
                {group.label && <p className={styles.groupLabel}>{group.label}</p>}
                <div className={styles.dropGrid}>
                  {group.drops.map((drop, di) => <DropChip key={di} drop={drop} idx={di} />)}
                </div>
              </div>
            )) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>—</p>
            )}
          </div>
        </div>
      )}

      {/* ── WEEKLY ROTATION ── */}
      {hasSchedule && (
        <div className="container" style={{ paddingTop: 'var(--space-8)' }}>
          <h2 className={styles.sectionTitle}>{t(UI.domain_weekly_rot)}</h2>
          <p className={styles.sectionSub}>{t(UI.domain_drops_by_day)}</p>
          <div className={styles.weeklyGrid}>
            {([0, 1, 2] as const).map(groupIdx => {
              const group = weeklyGroups.find(g => g.group === groupIdx)
              const isToday = dayGroup === 'all' || dayGroup === groupIdx
              return (
                <div key={groupIdx} className={`${styles.weeklyCard} ${isToday ? styles.weeklyCardActive : ''}`}>
                  <div className={styles.weeklyDayLabel}>
                    {dayLabel(groupIdx)}
                    {isToday && <span className={styles.todayBadge}>{t(UI.domains_today)}</span>}
                  </div>
                  {group?.label && <p className={styles.groupLabel}>{group.label}</p>}
                  <div className={styles.dropGrid}>
                    {(group?.drops ?? []).map((drop, di) => <DropChip key={di} drop={drop} idx={di} />)}
                  </div>
                  {(!group || group.drops.length === 0) && (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>—</p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── PHASES ── */}
      {(domain.unlockLevels?.length ?? 0) > 0 && (
        <div className="container" style={{ paddingTop: hasSchedule ? 'var(--space-8)' : 'var(--space-10)', paddingBottom: 'var(--space-16)' }}>
          <h2 className={styles.sectionTitle}>{t(UI.domain_phases)}</h2>
          <p className={styles.sectionSub}>{t(UI.domain_unlock_rewards)}</p>

          <div className={styles.phaseList}>
            {domain.unlockLevels!.map((phase, idx) => (
              <div key={idx} className={styles.phaseCard}>
                <div className={styles.phaseHeader}>
                  <span className={styles.phaseLabel} style={{ background: `${accentColor}20`, color: accentColor, borderColor: `${accentColor}40` }}>
                    {phase.levelName}
                  </span>
                  <div className={styles.phaseMeta}>
                    {phase.requiredAR != null && <span className={styles.metaChip}>AR {phase.requiredAR}+</span>}
                    {phase.recommendLevel != null && <span className={styles.metaChip}>Lv. {phase.recommendLevel}+</span>}
                  </div>
                </div>

                {(phase.drops ?? []).length > 0 && (
                  <div className={styles.drops}>
                    <p className={styles.dropsLabel}>{t(UI.domain_rewards)}</p>
                    <div className={styles.dropGrid}>
                      {phase.drops!.map((drop, dIdx) => <DropChip key={dIdx} drop={drop} idx={dIdx} />)}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {!hasSchedule && (domain.unlockLevels?.length ?? 0) === 0 && (
        <div className="container" style={{ paddingTop: 'var(--space-10)', paddingBottom: 'var(--space-16)' }}>
          <p style={{ color: 'var(--text-muted)' }}>{t(UI.domain_no_info)}</p>
        </div>
      )}
    </div>
  )
}
