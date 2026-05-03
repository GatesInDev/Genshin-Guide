'use client'

import Link from 'next/link'
import { useLanguage } from '@/lib/LanguageContext'
import { UI } from '@/lib/uiStrings'
import styles from './tierlist.module.css'

const TIERS = [
  { id: 'SS', label: 'SS', color: '#ef4444', bg: 'rgba(239,68,68,0.12)' },
  { id: 'S',  label: 'S',  color: '#f97316', bg: 'rgba(249,115,22,0.12)' },
  { id: 'A',  label: 'A',  color: '#c8aa5a', bg: 'rgba(200,170,90,0.12)' },
  { id: 'B',  label: 'B',  color: '#22c55e', bg: 'rgba(34,197,94,0.12)' },
  { id: 'C',  label: 'C',  color: '#3b82f6', bg: 'rgba(59,130,246,0.12)' },
]

const ELEMENT_COLORS: Record<string, string> = {
  Pyro: '#ef7a40', Hydro: '#31a2f4', Anemo: '#5ec49a',
  Geo: '#c8a835', Electro: '#a176d1', Cryo: '#7cc49e', Dendro: '#7abf2e',
}

interface Character {
  slug: string; name: string; namePt?: string; nameJa?: string; nameZh?: string
  element: string; rarity: 4 | 5; thumbnail?: string; tier?: string
}

interface Props { characters: Character[] }

export default function TierListClient({ characters }: Props) {
  const { lang, t } = useLanguage()

  const grouped = TIERS.reduce<Record<string, Character[]>>((acc, tier) => {
    acc[tier.id] = characters.filter((c) => c.tier === tier.id)
    return acc
  }, {})
  const unranked = characters.filter((c) => !c.tier || !TIERS.find((t) => t.id === c.tier))

  function displayName(c: Character): string {
    if (lang === 'pt') return c.namePt ?? c.name
    if (lang === 'ja') return c.nameJa ?? c.name
    if (lang === 'zh') return c.nameZh ?? c.name
    return c.name
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className="container">
          <span className={styles.eyebrow}>Genshin Impact</span>
          <h1 className={styles.title}>Tier List</h1>
          <p className={styles.subtitle}>{t(UI.tierlist_sub)}</p>
          <p className={styles.note}>💡 {t(UI.tierlist_note)}</p>
        </div>
      </div>

      <div className="container section">
        <div className={styles.tierTable} role="table">
          {TIERS.map((tier) => {
            const list = grouped[tier.id] ?? []
            return (
              <div
                key={tier.id}
                className={styles.tierRow}
                role="row"
                style={{ '--tier-color': tier.color, '--tier-bg': tier.bg } as React.CSSProperties}
              >
                <div className={styles.tierLabel} role="rowheader" aria-label={`Tier ${tier.label}`}>
                  <span className={styles.tierLetter}>{tier.label}</span>
                </div>
                <div className={styles.tierChars} role="cell">
                  {list.length === 0 ? (
                    <span className={styles.empty}>—</span>
                  ) : (
                    list.map((c) => {
                      const elColor = ELEMENT_COLORS[c.element] ?? '#888'
                      return (
                        <Link
                          key={c.slug}
                          href={`/characters/${c.slug}`}
                          id={`tier-${tier.id}-${c.slug}`}
                          className={styles.charChip}
                          title={`${displayName(c)} — ${c.element}`}
                        >
                          {c.thumbnail ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={c.thumbnail} alt={c.name} className={styles.chipImg} />
                          ) : (
                            <div
                              className={styles.chipPlaceholder}
                              style={{ background: `${elColor}33` }}
                            >
                              <span style={{ color: elColor, fontSize: '0.6rem', fontWeight: 800 }}>
                                {c.element.substring(0, 2).toUpperCase()}
                              </span>
                            </div>
                          )}
                          <span className={styles.chipName}>{displayName(c)}</span>
                          <div
                            className={styles.chipRarity}
                            style={{ background: c.rarity === 5 ? 'rgba(200,170,90,0.3)' : 'rgba(161,118,209,0.3)' }}
                          >
                            {c.rarity}★
                          </div>
                        </Link>
                      )
                    })
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {unranked.length > 0 && (
          <div className={styles.unranked}>
            <h2 className={styles.unrankedTitle}>{t(UI.tierlist_unranked)}</h2>
            <div className={styles.unrankedGrid}>
              {unranked.map((c) => (
                <Link
                  key={c.slug}
                  href={`/characters/${c.slug}`}
                  id={`tier-unranked-${c.slug}`}
                  className={styles.charChip}
                  title={displayName(c)}
                >
                  {c.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.thumbnail} alt={c.name} className={styles.chipImg} />
                  ) : (
                    <div className={styles.chipPlaceholder}>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.6rem' }}>?</span>
                    </div>
                  )}
                  <span className={styles.chipName}>{displayName(c)}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
