'use client'

import { useState, useMemo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useLanguage } from '@/lib/LanguageContext'
import { UI } from '@/lib/uiStrings'
import type { LangMap } from '@/lib/uiStrings'
import styles from './mobs.module.css'

const TYPE_OPTIONS = ['all', 'boss', 'weekly', 'elite', 'common'] as const

const FILTER_LABELS: Record<string, LangMap> = {
  boss:   UI.mob_bosses,
  weekly: UI.mob_weeklies,
  elite:  UI.mob_elite,
  common: UI.mob_commons,
}

const BADGE_LABELS: Record<string, LangMap> = {
  boss:   UI.mob_boss,
  weekly: UI.mob_weekly,
  elite:  UI.mob_elite,
  common: UI.mob_common,
  other:  UI.mob_other,
}

interface Mob {
  slug: string
  name: string; namePt?: string; nameJa?: string; nameZh?: string
  type: string; region?: string; thumbnail?: string
  description?: string; descriptionPt?: string; descriptionJa?: string; descriptionZh?: string
}

interface Props { mobs: Mob[] }

export default function MobsClient({ mobs }: Props) {
  const { lang, t } = useLanguage()
  const [search, setSearch] = useState('')
  const [type,   setType]   = useState('all')

  function localize(en?: string, pt?: string, ja?: string, zh?: string) {
    if (lang === 'pt') return pt ?? en
    if (lang === 'ja') return ja ?? en
    if (lang === 'zh') return zh ?? en
    return en
  }

  const filtered = useMemo(() => mobs.filter(m => {
    if (type !== 'all') {
      const normalized = ['boss', 'weekly', 'elite', 'common'].includes(m.type) ? m.type : 'other'
      if (normalized !== type) return false
    }
    if (search) {
      const q = search.toLowerCase()
      const localName = localize(m.name, m.namePt, m.nameJa, m.nameZh) ?? m.name
      if (!localName.toLowerCase().includes(q) && !m.name.toLowerCase().includes(q) &&
          !m.region?.toLowerCase().includes(q)) return false
    }
    return true
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [mobs, type, search, lang])

  const hasFilter = type !== 'all' || !!search

  return (
    <div className="filter-page">
      <div className="filter-bar">
        <input
          type="search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={t(UI.enemies_search)}
          className="filter-search"
        />

        {/* Mobile dropdown */}
        <div className="filter-mobile-selects">
          <div className="filter-mobile-item">
            <span className="filter-label">{t(UI.filter_type)}</span>
            <select className="filter-mobile-select" value={type} onChange={e => setType(e.target.value)}>
              {TYPE_OPTIONS.map(tp => (
                <option key={tp} value={tp}>
                  {tp === 'all' ? t(UI.filter_all) : t(FILTER_LABELS[tp] ?? UI.filter_all)}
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
              {TYPE_OPTIONS.map(tp => (
                <button
                  key={tp}
                  onClick={() => setType(tp)}
                  aria-pressed={type === tp}
                  className={`filter-chip ${type === tp ? 'filter-chip-active' : ''}`}
                >
                  {tp === 'all' ? t(UI.filter_all) : t(FILTER_LABELS[tp] ?? UI.filter_all)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="filter-count-row">
          <span className="filter-count">{filtered.length} {t(UI.enemies_count)}</span>
          {hasFilter && (
            <button className="filter-reset" onClick={() => { setSearch(''); setType('all') }}>
              {t(UI.filter_reset)}
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="filter-empty">
          <p>{t(UI.enemies_none)}</p>
          <p>{t(UI.filter_try_adjust)}</p>
        </div>
      ) : (
        <div className="page-card-grid-wide">
          {filtered.map(mob => {
            const isBoss = mob.type === 'boss' || mob.type === 'weekly'
            const normalizedType = ['boss', 'weekly', 'elite', 'common'].includes(mob.type) ? mob.type : 'other'
            return (
              <Link
                key={mob.slug}
                href={`/mobs/${mob.slug}`}
                className={`${styles.mobCard} ${isBoss ? styles.mobCardBoss : ''}`}
              >
                <div className={styles.cardTop}>
                  {mob.thumbnail ? (
                    <div className={styles.imgWrap}>
                      <Image
                        src={mob.thumbnail}
                        alt={mob.name}
                        width={isBoss ? 80 : 56}
                        height={isBoss ? 80 : 56}
                        className={styles.img}
                      />
                    </div>
                  ) : (
                    <div className={`${styles.imgPlaceholder} ${isBoss ? styles.imgPlaceholderBoss : ''}`} />
                  )}
                  <div className={styles.cardInfo}>
                    <h3 className={`${styles.mobName} ${isBoss ? styles.mobNameBoss : ''}`}>
                      {localize(mob.name, mob.namePt, mob.nameJa, mob.nameZh)}
                    </h3>
                    <div className={styles.metaRow}>
                      <span className={`${styles.typeBadge} ${(styles as any)[`type_${mob.type}`] ?? ''}`}>
                        {t(BADGE_LABELS[normalizedType] ?? UI.mob_other)}
                      </span>
                      {mob.region && <span className={styles.regionBadge}>{mob.region}</span>}
                    </div>
                  </div>
                </div>
                {mob.description && (
                  <p className={styles.description}>
                    {(() => {
                      const desc = localize(mob.description, mob.descriptionPt, mob.descriptionJa, mob.descriptionZh) ?? mob.description
                      return desc.length > 120 ? desc.slice(0, 120) + '…' : desc
                    })()}
                  </p>
                )}
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
