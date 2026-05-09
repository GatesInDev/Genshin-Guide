'use client'

import { useState, useMemo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useLanguage } from '@/lib/LanguageContext'
import { UI } from '@/lib/uiStrings'
import { ArtifactIcon } from '@/components/Icons/Icons'
import { RichText } from '@/lib/richText'
import styles from './artifacts.module.css'

interface Artifact {
  slug: string
  name: string; namePt?: string; nameJa?: string; nameZh?: string
  domain?: string; thumbnail?: string
  set2Bonus?: string; set2BonusPt?: string; set2BonusJa?: string; set2BonusZh?: string
  set4Bonus?: string; set4BonusPt?: string; set4BonusJa?: string; set4BonusZh?: string
}

interface Props { artifacts: Artifact[] }

const ELEMENT_COLORS: Record<string, string> = {
  Pyro: '#ef7a40', Hydro: '#31a2f4', Anemo: '#4ec99a',
  Geo: '#c8a835', Electro: '#a176d1', Cryo: '#7cc9e5', Dendro: '#79c41e',
}

const ELEMENTS = ['Pyro', 'Hydro', 'Cryo', 'Electro', 'Anemo', 'Geo', 'Dendro'] as const

type RoleKey = 'all' | 'atk' | 'crit' | 'hypercarry' | 'support' | 'healing' | 'em' | 'er'

const ROLES: { key: RoleKey; en: string; pt: string }[] = [
  { key: 'all',        en: 'All',           pt: 'Todos'       },
  { key: 'atk',        en: 'ATK Bonus',     pt: 'Bônus ATK'   },
  { key: 'crit',       en: 'CRIT',          pt: 'CRIT'        },
  { key: 'hypercarry', en: 'Hypercarry',    pt: 'Hypercarry'  },
  { key: 'support',    en: 'Support',       pt: 'Suporte'     },
  { key: 'healing',    en: 'Healing',       pt: 'Cura'        },
  { key: 'em',         en: 'Elem. Mastery', pt: 'Maestria'    },
  { key: 'er',         en: 'Energy',        pt: 'Energia'     },
]

function bonusText(a: Artifact): string {
  return `${a.set2Bonus ?? ''} ${a.set4Bonus ?? ''}`.toLowerCase()
}

function matchRole(role: RoleKey, a: Artifact): boolean {
  const t = bonusText(a)
  const isTeam = /party members|all nearby|all party/.test(t)
  switch (role) {
    case 'all':        return true
    case 'atk':        return /\batk\b/.test(t)
    case 'crit':       return /\bcrit\b/.test(t)
    case 'hypercarry': return /normal attack|charged attack|plunging|skill dmg|burst dmg/.test(t) && !isTeam
    case 'support':    return isTeam || /decrease.*res|reduce.*res|viridescent/.test(t)
    case 'healing':    return /heal|regenerat/.test(t)
    case 'em':         return /elemental mastery/.test(t)
    case 'er':         return /energy recharge/.test(t)
    default:           return true
  }
}

function matchElement(el: string, a: Artifact): boolean {
  if (el === 'all') return true
  return bonusText(a).includes(el.toLowerCase())
}

export default function ArtifactsClient({ artifacts }: Props) {
  const { lang, t } = useLanguage()
  const [search,  setSearch]  = useState('')
  const [role,    setRole]    = useState<RoleKey>('all')
  const [element, setElement] = useState('all')

  function localize(en?: string, pt?: string, ja?: string, zh?: string) {
    if (lang === 'pt') return pt ?? en
    if (lang === 'ja') return ja ?? en
    if (lang === 'zh') return zh ?? en
    return en
  }

  function roleLabel(r: { en: string; pt: string }) {
    return lang === 'pt' ? r.pt : r.en
  }

  const filtered = useMemo(() => artifacts.filter(a => {
    if (!matchRole(role, a))    return false
    if (!matchElement(element, a)) return false
    if (search) {
      const q = search.toLowerCase()
      const name = localize(a.name, a.namePt, a.nameJa, a.nameZh) ?? a.name
      if (
        !name.toLowerCase().includes(q) &&
        !a.name.toLowerCase().includes(q) &&
        !(a.domain?.toLowerCase().includes(q)) &&
        !(bonusText(a).includes(q))
      ) return false
    }
    return true
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [artifacts, search, role, element, lang])

  const hasFilter = role !== 'all' || element !== 'all' || !!search

  function reset() { setRole('all'); setElement('all'); setSearch('') }

  return (
    <div className="filter-page">
      <div className="filter-bar">

        {/* Search */}
        <input
          type="search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={t(UI.artifacts_search)}
          className="filter-search"
        />

        {/* Mobile dropdowns */}
        <div className="filter-mobile-selects">
          <div className="filter-mobile-item">
            <span className="filter-label">{lang === 'pt' ? 'Tipo' : 'Role'}</span>
            <select className="filter-mobile-select" value={role} onChange={e => setRole(e.target.value as RoleKey)}>
              {ROLES.map(r => (
                <option key={r.key} value={r.key}>{roleLabel(r)}</option>
              ))}
            </select>
          </div>
          <div className="filter-mobile-item">
            <span className="filter-label">{lang === 'pt' ? 'Elemento' : 'Element'}</span>
            <select className="filter-mobile-select" value={element} onChange={e => setElement(e.target.value)}>
              <option value="all">{lang === 'pt' ? 'Todos' : 'All'}</option>
              {ELEMENTS.map(el => (
                <option key={el} value={el}>{el}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Desktop chips — Role filter */}
        <div className="filter-desktop-chips">
          <div className="filter-group">
            <span className="filter-label">{lang === 'pt' ? 'Tipo' : 'Role'}</span>
            <div className="filter-chips">
              {ROLES.map(r => (
                <button
                  key={r.key}
                  onClick={() => setRole(r.key)}
                  aria-pressed={role === r.key}
                  className={`filter-chip ${role === r.key ? 'filter-chip-active' : ''}`}
                >
                  {roleLabel(r)}
                </button>
              ))}
            </div>
          </div>

          {/* Element filter */}
          <div className="filter-group">
            <span className="filter-label">{lang === 'pt' ? 'Elemento' : 'Element'}</span>
            <div className="filter-chips">
              <button
                onClick={() => setElement('all')}
                aria-pressed={element === 'all'}
                className={`filter-chip ${element === 'all' ? 'filter-chip-active' : ''}`}
              >
                {lang === 'pt' ? 'Todos' : 'All'}
              </button>
              {ELEMENTS.map(el => {
                const active = element === el
                return (
                  <button
                    key={el}
                    onClick={() => setElement(active ? 'all' : el)}
                    aria-pressed={active}
                    className={`filter-chip ${active ? 'filter-chip-active' : ''}`}
                    style={active ? {
                      borderColor: ELEMENT_COLORS[el],
                      background: `${ELEMENT_COLORS[el]}22`,
                      color: ELEMENT_COLORS[el],
                    } : {}}
                  >
                    {el}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Count + reset */}
        <div className="filter-count-row">
          <span className="filter-count">{filtered.length} {t(UI.artifacts_count)}</span>
          {hasFilter && (
            <button className="filter-reset" onClick={reset}>
              {t(UI.filter_reset)}
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="filter-empty">
          <p>{t(UI.artifacts_none)}</p>
          <p>{t(UI.filter_try_adjust)}</p>
        </div>
      ) : (
        <div className="page-card-grid-wide">
          {filtered.map(a => (
            <Link key={a.slug} href={`/artifacts/${a.slug}`} className={styles.card}>
              <div className={styles.cardTop}>
                {a.thumbnail ? (
                  <Image src={a.thumbnail} alt={a.name} width={64} height={64} className={styles.img} />
                ) : (
                  <div className={styles.imgPlaceholder}><ArtifactIcon size={28} /></div>
                )}
                <div className={styles.cardInfo}>
                  <h2 className={styles.name}>{localize(a.name, a.namePt, a.nameJa, a.nameZh)}</h2>
                  {a.domain && <p className={styles.domain}>{a.domain}</p>}
                </div>
              </div>
              <div className={styles.bonuses}>
                {a.set2Bonus && (
                  <div className={styles.bonus}>
                    <span className={styles.bonusLabel}>2 {t(UI.artifacts_piece)}</span>
                    <p className={styles.bonusText}><RichText text={localize(a.set2Bonus, a.set2BonusPt, a.set2BonusJa, a.set2BonusZh)} /></p>
                  </div>
                )}
                {a.set4Bonus && (
                  <div className={styles.bonus}>
                    <span className={styles.bonusLabel}>4 {t(UI.artifacts_piece)}</span>
                    <p className={styles.bonusText}><RichText text={localize(a.set4Bonus, a.set4BonusPt, a.set4BonusJa, a.set4BonusZh)} /></p>
                  </div>
                )}
              </div>
              <span className={styles.viewMore}>{t(UI.artifacts_view)}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
