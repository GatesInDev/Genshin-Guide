'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { useLanguage } from '@/lib/LanguageContext'
import { UI } from '@/lib/uiStrings'
import type { LangMap } from '@/lib/uiStrings'
import { useSettings } from '@/lib/SettingsContext'
import { getGenshinDayGroup, GROUP_DAYS_PT, GROUP_DAYS_EN, GROUP_DAYS_JA, GROUP_DAYS_ZH } from '@/lib/genshinDay'
import styles from './domains.module.css'

const TYPE_OPTIONS = ['all', 'artifacts', 'talent', 'weapon_ascension', 'other'] as const

const TYPE_FILTER_LABELS: Record<string, LangMap> = {
  artifacts:        UI.domain_artifacts,
  talent:           UI.domain_talent,
  weapon_ascension: UI.domain_weapons_asc,
  other:            UI.domain_other,
}

const TYPE_BADGE_LABELS: Record<string, LangMap> = {
  artifacts:        UI.domain_artifacts,
  talent:           UI.domain_talent,
  weapon_ascension: UI.domain_weapons_asc,
  trounce:          UI.domain_trounce,
  one_time:         UI.domain_one_time,
  other:            UI.domain_other,
}

const TYPE_COLOR: Record<string, string> = {
  artifacts: '#c8a85a', talent: '#5b8dee', weapon_ascension: '#4ec99a', other: '#8892a8',
}

interface WeeklyGroup { group: number; label?: string; drops: { itemSlug: string }[] }

interface Domain {
  slug: string
  name: string; namePt?: string; nameJa?: string; nameZh?: string
  types?: string[]; region?: string; unlockLevels?: number[]
  description?: string; descriptionPt?: string; descriptionJa?: string; descriptionZh?: string
  weeklyGroups?: WeeklyGroup[]
}

interface Props { domains: Domain[] }

export default function DomainsClient({ domains }: Props) {
  const { lang, t } = useLanguage()
  const { utcOffset } = useSettings()
  const [search, setSearch] = useState('')
  const [type,   setType]   = useState('all')

  function localize(en?: string, pt?: string, ja?: string, zh?: string) {
    if (lang === 'pt') return pt ?? en
    if (lang === 'ja') return ja ?? en
    if (lang === 'zh') return zh ?? en
    return en
  }

  const dayGroup = getGenshinDayGroup(utcOffset)

  const filtered = useMemo(() => domains.filter(d => {
    if (type !== 'all') {
      const types = d.types ?? []
      const matches = type === 'other'
        ? !types.some(tp => ['artifacts', 'talent', 'weapon_ascension'].includes(tp))
        : types.includes(type)
      if (!matches) return false
    }
    if (search) {
      const q = search.toLowerCase()
      const localName = localize(d.name, d.namePt, d.nameJa, d.nameZh) ?? d.name
      if (!localName.toLowerCase().includes(q) && !d.name.toLowerCase().includes(q) &&
          !d.region?.toLowerCase().includes(q)) return false
    }
    return true
  }), [domains, type, search])

  const hasFilter = type !== 'all' || !!search

  return (
    <div className="filter-page">
      <div className="filter-bar">
        <input
          type="search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={t(UI.domains_search)}
          className="filter-search"
        />

        {/* Mobile dropdown */}
        <div className="filter-mobile-selects">
          <div className="filter-mobile-item">
            <span className="filter-label">{t(UI.filter_type)}</span>
            <select className="filter-mobile-select" value={type} onChange={e => setType(e.target.value)}>
              {TYPE_OPTIONS.map(tp => (
                <option key={tp} value={tp}>
                  {tp === 'all' ? t(UI.filter_all) : t(TYPE_FILTER_LABELS[tp] ?? UI.filter_all)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Desktop chips */}
        <div className="filter-desktop-chips">
          <div className="filter-group">
            <span className="filter-label">{t(UI.filter_type)}</span>
            <div className="filter-chips">
              {TYPE_OPTIONS.map(tp => {
                const isActive = type === tp
                const color = tp !== 'all' ? TYPE_COLOR[tp] : undefined
                return (
                  <button
                    key={tp}
                    onClick={() => setType(tp)}
                    aria-pressed={isActive}
                    className={`filter-chip ${isActive ? 'filter-chip-active' : ''}`}
                    style={tp !== 'all' && isActive && color ? {
                      borderColor: color, color, background: `${color}20`,
                    } : {}}
                  >
                    {tp === 'all' ? t(UI.filter_all) : t(TYPE_FILTER_LABELS[tp] ?? UI.filter_all)}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="filter-count-row">
          <span className="filter-count">{filtered.length} {t(UI.domains_count)}</span>
          {hasFilter && (
            <button className="filter-reset" onClick={() => { setSearch(''); setType('all') }}>
              {t(UI.filter_reset)}
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="filter-empty">
          <p>{t(UI.domains_none)}</p>
          <p>{t(UI.filter_try_adjust)}</p>
        </div>
      ) : (
        <div className="page-card-grid-wide">
          {filtered.map(domain => {
            const primaryType = (domain.types ?? []).find(tp =>
              ['artifacts', 'talent', 'weapon_ascension'].includes(tp)
            ) ?? 'other'
            const color = TYPE_COLOR[primaryType] ?? '#8892a8'
            const isRotating = (domain.types ?? []).some(tp => ['talent', 'weapon_ascension'].includes(tp))
            const weeklyGroups = domain.weeklyGroups ?? []
            const todayGroup = isRotating && weeklyGroups.length > 0
              ? (dayGroup === 'all' ? weeklyGroups : weeklyGroups.filter(g => g.group === dayGroup))
              : []
            const todayDropCount = todayGroup.reduce((s, g) => s + g.drops.length, 0)
            const todayDayLabel = dayGroup === 'all'
              ? t(UI.domains_sunday)
              : lang === 'pt' ? GROUP_DAYS_PT[dayGroup]
              : lang === 'ja' ? GROUP_DAYS_JA[dayGroup]
              : lang === 'zh' ? GROUP_DAYS_ZH[dayGroup]
              : GROUP_DAYS_EN[dayGroup]
            const phaseCount = domain.unlockLevels?.length ?? 0

            return (
              <Link
                key={domain.slug}
                href={`/domains/${domain.slug}`}
                className={styles.card}
                style={{ '--accent': color } as React.CSSProperties}
              >
                <div className={styles.cardHeader}>
                  <div className={styles.cardHeaderText}>
                    <h3 className={styles.domainName}>{localize(domain.name, domain.namePt, domain.nameJa, domain.nameZh)}</h3>
                    <div className={styles.badges}>
                      {domain.region && <span className={styles.regionBadge}>{domain.region}</span>}
                      {(domain.types ?? []).map(tp => (
                        <span key={tp} className={styles.typeBadge}>
                          {t(TYPE_BADGE_LABELS[tp] ?? UI.domain_other)}
                        </span>
                      ))}
                    </div>
                  </div>
                  {phaseCount > 0 && (
                    <span className={styles.phaseCount}>
                      {phaseCount} {t(phaseCount === 1 ? UI.domains_phase : UI.domains_phases)}
                    </span>
                  )}
                </div>
                {todayDropCount > 0 && (
                  <div className={styles.todayRow}>
                    <span className={styles.todayDot} />
                    <span className={styles.todayLabel}>
                      {t(UI.domains_today)} ({todayDayLabel}):
                    </span>
                    <span className={styles.todayDrops}>
                      {todayGroup.map(g => g.label).filter(Boolean).join(' · ') || `${todayDropCount} ${t(UI.domains_items)}`}
                    </span>
                  </div>
                )}
                {domain.description && <p className={styles.description}>{localize(domain.description, domain.descriptionPt, domain.descriptionJa, domain.descriptionZh)}</p>}
                <span className={styles.viewMore}>{t(UI.domains_view)}</span>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
