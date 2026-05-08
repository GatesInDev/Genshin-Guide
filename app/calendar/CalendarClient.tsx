'use client'

import { Fragment, useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import Image from 'next/image'
import {
  DomainIcon, CakeIcon, WeaponIcon, CharacterIcon,
  ChevronLeftIcon, ChevronRightIcon,
} from '@/components/Icons/Icons'
import { useLanguage } from '@/lib/LanguageContext'
import { useSettings } from '@/lib/SettingsContext'
import { UI } from '@/lib/uiStrings'
import styles from './calendar.module.css'

interface Domain {
  slug: string
  name: string; namePt?: string; nameJa?: string; nameZh?: string
  types?: string[]
  weeklyGroups?: { group: number; drops: { itemSlug: string }[] }[]
}
interface BirthdayChar {
  slug: string
  name: string; namePt?: string; nameJa?: string; nameZh?: string
  thumbnail?: string
  birthday: string
}
interface Props {
  domains: Domain[]
  birthdayChars: BirthdayChar[]
  itemMap: Record<string, { name: string; namePt?: string; nameJa?: string; nameZh?: string; thumbnail?: string; rarity?: number }>
}
interface TooltipState {
  domain: Domain
  drops: { itemSlug: string }[]
  x: number
  y: number
  alignRight?: boolean
}

const DAY_TO_GROUP: (number | 'all')[] = [0, 1, 2, 0, 1, 2, 'all']

const DAY_NAMES: Record<string, string[]> = {
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  pt: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
  ja: ['月', '火', '水', '木', '金', '土', '日'],
  zh: ['一', '二', '三', '四', '五', '六', '日'],
}
const MONTHS: Record<string, string[]> = {
  en: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
  pt: ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'],
  ja: ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'],
  zh: ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'],
}

export default function CalendarClient({ domains, birthdayChars, itemMap }: Props) {
  const { lang, t } = useLanguage()
  const { utcOffset } = useSettings()
  const [weekOffset, setWeekOffset] = useState(0)
  const [tooltip, setTooltip] = useState<TooltipState | null>(null)
  const [mounted, setMounted] = useState(false)
  const [visible, setVisible] = useState(false)
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setMounted(true)
    requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)))
  }, [])

  const serverToday = useMemo(() => {
    const now = new Date()
    const ms = now.getTime() + utcOffset * 3600_000
    const s = new Date(ms)
    const h = s.getUTCHours()
    const y = s.getUTCFullYear(), mo = s.getUTCMonth()
    const d = h < 4 ? s.getUTCDate() - 1 : s.getUTCDate()
    return new Date(y, mo, d)
  }, [utcOffset])

  const weekDays = useMemo(() => {
    const jsDay = serverToday.getDay()
    const toMon = jsDay === 0 ? -6 : 1 - jsDay
    const mon = new Date(serverToday)
    mon.setDate(serverToday.getDate() + toMon + weekOffset * 7)
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(mon)
      d.setDate(mon.getDate() + i)
      return d
    })
  }, [serverToday, weekOffset])

  const todayIdx = useMemo(
    () => weekDays.findIndex(d =>
      d.getFullYear() === serverToday.getFullYear() &&
      d.getMonth()    === serverToday.getMonth()    &&
      d.getDate()     === serverToday.getDate()
    ),
    [weekDays, serverToday],
  )

  const bdayByDay = useMemo(() => {
    const map: Record<number, BirthdayChar[]> = {}
    for (const c of birthdayChars) {
      const [m, d] = c.birthday.split('/').map(Number)
      if (!m || !d) continue
      weekDays.forEach((wd, i) => {
        if (wd.getMonth() + 1 === m && wd.getDate() === d) {
          (map[i] ??= []).push(c)
        }
      })
    }
    return map
  }, [birthdayChars, weekDays])

  function isDomainActiveOnDay(domain: Domain, dayIdx: number) {
    if (!domain.weeklyGroups?.length) return false
    const g = DAY_TO_GROUP[dayIdx]
    return domain.weeklyGroups.some(wg => g === 'all' || wg.group === g)
  }

  function getDropsForDay(domain: Domain, dayIdx: number) {
    const g = DAY_TO_GROUP[dayIdx]
    if (g === 'all') {
      const all = domain.weeklyGroups?.flatMap(wg => wg.drops) ?? []
      return [...new Map(all.map(dr => [dr.itemSlug, dr])).values()]
    }
    return domain.weeklyGroups?.find(wg => wg.group === g)?.drops ?? []
  }

  function lD(d: Domain) {
    return (lang === 'pt' ? d.namePt : lang === 'ja' ? d.nameJa : lang === 'zh' ? d.nameZh : undefined) ?? d.name
  }
  function lC(c: BirthdayChar) {
    return (lang === 'pt' ? c.namePt : lang === 'ja' ? c.nameJa : lang === 'zh' ? c.nameZh : undefined) ?? c.name
  }
  function lItem(slug: string) {
    const item = itemMap[slug]
    if (!item) return slug
    return (lang === 'pt' ? item.namePt : lang === 'ja' ? item.nameJa : lang === 'zh' ? item.nameZh : undefined) ?? item.name
  }

  const months   = MONTHS[lang]    ?? MONTHS.en
  const dayNames = DAY_NAMES[lang] ?? DAY_NAMES.en

  function weekLabel() {
    const d1 = weekDays[0], d7 = weekDays[6]
    if (d1.getMonth() === d7.getMonth())
      return `${months[d1.getMonth()]} ${d1.getDate()} – ${d7.getDate()}, ${d1.getFullYear()}`
    return `${months[d1.getMonth()]} ${d1.getDate()} – ${months[d7.getMonth()]} ${d7.getDate()}, ${d7.getFullYear()}`
  }

  const scheduleHide = useCallback(() => {
    hideTimer.current = setTimeout(() => setTooltip(null), 120)
  }, [])
  const cancelHide = useCallback(() => {
    if (hideTimer.current) clearTimeout(hideTimer.current)
  }, [])

  function openTooltip(
    e: React.MouseEvent<HTMLElement>,
    domain: Domain,
    drops: { itemSlug: string }[],
  ) {
    cancelHide()
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    const alignRight = rect.left + 240 > window.innerWidth
    setTooltip({ domain, drops, x: alignRight ? rect.right : rect.left, y: rect.bottom + 6, alignRight })
  }

  const talentDomains = domains.filter(d => d.types?.includes('talent'))
  const weaponDomains = domains.filter(d => d.types?.includes('weapon_ascension'))
  const weekBdayCount = Object.values(bdayByDay).reduce((s, a) => s + a.length, 0)

  function renderDomainCells(domain: Domain, type: 'talent' | 'weapon') {
    return weekDays.map((_, i) => {
      const active = isDomainActiveOnDay(domain, i)
      const drops  = active ? getDropsForDay(domain, i) : []
      const shown  = drops.slice(0, 2)
      const extra  = drops.length - shown.length

      return (
        <div
          key={i}
          className={[
            styles.dayCell,
            todayIdx === i ? styles.todayCell : '',
            active ? (type === 'talent' ? styles.talentActive : styles.weaponActive) : '',
          ].join(' ')}
          onMouseEnter={active ? (e) => openTooltip(e, domain, drops) : undefined}
          onMouseLeave={active ? scheduleHide : undefined}
        >
          {active && (
            <div className={styles.iconRow}>
              {shown.map(dr => {
                const item = itemMap[dr.itemSlug]
                if (!item?.thumbnail) return null
                return (
                  <span key={dr.itemSlug} className={styles.itemIcon}>
                    <Image
                      src={item.thumbnail}
                      alt={lItem(dr.itemSlug)}
                      width={28}
                      height={28}
                      loading="eager"
                      style={{ objectFit: 'contain' }}
                    />
                  </span>
                )
              })}
              {extra > 0 && <span className={styles.extraChip}>+{extra}</span>}
            </div>
          )}
        </div>
      )
    })
  }

  return (
    <div className={styles.page}>

      <div className={styles.pageHeader}>
        <div className="container">
          <span className={styles.headerEyebrow}>Teyvat Archive</span>
          <h1 className={styles.headerTitle}>{t(UI.nav_calendar)}</h1>
        </div>
      </div>

      <section className={styles.calSection}>
        <div className="container">

          {!mounted && (
            <div className={`${styles.calSkeleton} ${visible ? styles.calSkeletonHide : ''}`}>
              <div className={styles.calSkeletonNav}>
                <div className={styles.skeletonBox} style={{ width: 30, height: 30, borderRadius: 'var(--radius-sm)' }} />
                <div className={styles.skeletonBox} style={{ width: 160, height: 18, borderRadius: 4 }} />
                <div className={styles.skeletonBox} style={{ width: 30, height: 30, borderRadius: 'var(--radius-sm)' }} />
              </div>
              <div className={styles.calSkeletonGrid}>
                <div className={styles.skeletonCorner} />
                {Array.from({ length: 7 }).map((_, i) => (
                  <div key={i} className={styles.calSkeletonHeader}>
                    <div className={styles.skeletonBox} style={{ width: 24, height: 10, borderRadius: 3 }} />
                    <div className={styles.skeletonBox} style={{ width: 26, height: 26, borderRadius: '50%' }} />
                  </div>
                ))}
                {[1, 2, 3].map(row => (
                  <Fragment key={row}>
                    <div className={styles.calSkeletonBanner} />
                    <div className={styles.calSkeletonLabel}>
                      <div className={styles.skeletonBox} style={{ width: '70%', height: 12, borderRadius: 4 }} />
                    </div>
                    {Array.from({ length: 7 }).map((_, i) => (
                      <div key={i} className={styles.calSkeletonCell}>
                        {i % 3 !== 2 && (
                          <div style={{ display: 'flex' }}>
                            <div className={styles.skeletonBox} style={{ width: 28, height: 28, borderRadius: 5 }} />
                            <div className={styles.skeletonBox} style={{ width: 28, height: 28, borderRadius: 5, marginLeft: 5, opacity: 0.6 }} />
                          </div>
                        )}
                      </div>
                    ))}
                  </Fragment>
                ))}
              </div>
            </div>
          )}

          {mounted && (
          <div className={`${styles.calContent} ${visible ? styles.calContentVisible : ''}`}>
          <div className={styles.calNav}>
            <button onClick={() => setWeekOffset(o => o - 1)} className={styles.navBtn} aria-label="Previous week">
              <ChevronLeftIcon size={14} />
            </button>
            <div className={styles.calNavCenter}>
              <span className={styles.weekLabel}>{weekLabel()}</span>
              {weekOffset !== 0 && (
                <button onClick={() => setWeekOffset(0)} className={styles.todayBtn}>
                  {t({ en: 'Today', pt: 'Hoje', ja: '今日', zh: '今天' })}
                </button>
              )}
            </div>
            <button onClick={() => setWeekOffset(o => o + 1)} className={styles.navBtn} aria-label="Next week">
              <ChevronRightIcon size={14} />
            </button>
          </div>

          <div className={styles.calScrollWrap}>
            <div className={styles.calGrid}>

              <div className={styles.cornerCell} />
              {weekDays.map((d, i) => (
                <div key={i} className={`${styles.dayHeader} ${todayIdx === i ? styles.todayHeader : ''}`}>
                  <span className={styles.dayName}>{dayNames[i]}</span>
                  <span className={`${styles.dayNum} ${todayIdx === i ? styles.todayNum : ''}`}>
                    {d.getDate()}
                  </span>
                </div>
              ))}

              {talentDomains.length > 0 && (
                <>
                  <div className={styles.sectionBanner}>
                    <DomainIcon size={11} />
                    <span>{t({ en: 'Talent Books', pt: 'Livros de Talento', ja: '天賦本', zh: '天赋书' })}</span>
                  </div>
                  {talentDomains.map(domain => (
                    <Fragment key={domain.slug}>
                      <div className={`${styles.rowLabel} ${styles.talentLabel}`}>
                        <Link href={`/domains/${domain.slug}`} className={styles.domainLink}>{lD(domain)}</Link>
                      </div>
                      {renderDomainCells(domain, 'talent')}
                    </Fragment>
                  ))}
                </>
              )}

              {weaponDomains.length > 0 && (
                <>
                  <div className={styles.sectionBanner}>
                    <WeaponIcon size={11} />
                    <span>{t({ en: 'Weapon Materials', pt: 'Materiais de Arma', ja: '武器素材', zh: '武器材料' })}</span>
                  </div>
                  {weaponDomains.map(domain => (
                    <Fragment key={domain.slug}>
                      <div className={`${styles.rowLabel} ${styles.weaponLabel}`}>
                        <Link href={`/domains/${domain.slug}`} className={styles.domainLink}>{lD(domain)}</Link>
                      </div>
                      {renderDomainCells(domain, 'weapon')}
                    </Fragment>
                  ))}
                </>
              )}

              <div className={styles.sectionBanner}>
                <CakeIcon size={11} />
                <span>
                  {t({ en: 'Birthdays', pt: 'Aniversários', ja: '誕生日', zh: '生日' })}
                  {weekBdayCount > 0 && <span className={styles.bdayBadge}>{weekBdayCount}</span>}
                </span>
              </div>
              <div className={`${styles.rowLabel} ${styles.bdayLabel}`}>
                {t({ en: 'This week', pt: 'Esta semana', ja: '今週', zh: '本周' })}
              </div>
              {weekDays.map((_, i) => {
                const chars = bdayByDay[i] ?? []
                return (
                  <div key={i} className={`${styles.dayCell} ${styles.bdayCell} ${todayIdx === i ? styles.todayCell : ''}`}>
                    {chars.map(c => (
                      <Link key={c.slug} href={`/characters/${c.slug}`} className={styles.bdayChip}>
                        <span className={styles.bdayAvatarWrap}>
                          {c.thumbnail
                            ? <Image src={c.thumbnail} alt={c.name} width={22} height={22} className={styles.bdayAvatar} />
                            : <CharacterIcon size={13} />}
                        </span>
                        <span className={styles.bdayName}>{lC(c)}</span>
                      </Link>
                    ))}
                  </div>
                )
              })}

            </div>
          </div>
          </div>
          )}

        </div>
      </section>

      {mounted && tooltip && createPortal(
        <div
          className={styles.floatingTooltip}
          style={{
            top:   tooltip.y,
            left:  tooltip.alignRight ? undefined : tooltip.x,
            right: tooltip.alignRight ? window.innerWidth - tooltip.x : undefined,
          }}
          onMouseEnter={cancelHide}
          onMouseLeave={scheduleHide}
        >
          <Link href={`/domains/${tooltip.domain.slug}`} className={styles.tooltipTitle}>
            {lD(tooltip.domain)}
          </Link>
          <ul className={styles.tooltipList}>
            {tooltip.drops.map(dr => {
              const item = itemMap[dr.itemSlug]
              if (!item) return null
              return (
                <li key={dr.itemSlug} className={styles.tooltipItem}>
                  {item.thumbnail && (
                    <span className={styles.tooltipIconWrap}>
                      <Image src={item.thumbnail} alt={lItem(dr.itemSlug)} width={36} height={36} style={{ objectFit: 'contain' }} />
                    </span>
                  )}
                  <div className={styles.tooltipItemMeta}>
                    <span className={styles.tooltipItemName}>{lItem(dr.itemSlug)}</span>
                    {item.rarity && <span className={styles.tooltipItemStars}>{'★'.repeat(item.rarity)}</span>}
                  </div>
                </li>
              )
            })}
          </ul>
        </div>,
        document.body,
      )}

    </div>
  )
}
