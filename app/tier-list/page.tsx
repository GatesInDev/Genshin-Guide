import type { Metadata } from 'next'
import { connectDB } from '@/lib/db'
import Character from '@/lib/models/Character'
import styles from './tierlist.module.css'

export const metadata: Metadata = {
  title: 'Tier List',
  description: 'Tier List de personagens de Genshin Impact. Genshin Impact character tier list.',
}

const TIERS = [
  { id: 'SS', label: 'SS', color: '#ef4444', bg: 'rgba(239,68,68,0.12)' },
  { id: 'S',  label: 'S',  color: '#f97316', bg: 'rgba(249,115,22,0.12)' },
  { id: 'A',  label: 'A',  color: '#c8aa5a', bg: 'rgba(200,170,90,0.12)' },
  { id: 'B',  label: 'B',  color: '#22c55e', bg: 'rgba(34,197,94,0.12)' },
  { id: 'C',  label: 'C',  color: '#3b82f6', bg: 'rgba(59,130,246,0.12)' },
]

interface ICharacterLean {
  slug: string
  name: string
  namePt?: string
  element: string
  rarity: 4 | 5
  thumbnail?: string
  tier?: string
}

async function getCharacters(): Promise<ICharacterLean[]> {
  try {
    await connectDB()
    const chars = await Character.find({})
      .sort({ rarity: -1, name: 1 })
      .select('slug name namePt element rarity thumbnail tier')
      .lean()
    return chars as unknown as ICharacterLean[]
  } catch { return [] }
}

const ELEMENT_COLORS: Record<string, string> = {
  Pyro: '#ef7a40', Hydro: '#31a2f4', Anemo: '#5ec49a',
  Geo: '#c8a835', Electro: '#a176d1', Cryo: '#7cc49e', Dendro: '#7abf2e',
}

export default async function TierListPage() {
  const characters = await getCharacters()

  // Group by tier (use 'tier' field if set, otherwise put in a special "Unranked" group)
  const grouped = TIERS.reduce<Record<string, ICharacterLean[]>>((acc, t) => {
    acc[t.id] = characters.filter((c) => c.tier === t.id)
    return acc
  }, {})
  const unranked = characters.filter((c) => !c.tier || !TIERS.find((t) => t.id === c.tier))

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className="container">
          <span className={styles.eyebrow}>Genshin Impact</span>
          <h1 className={styles.title}>Tier List</h1>
          <p className={styles.subtitle}>
            Ranking geral de personagens para conteúdo atual do jogo.
            <br />
            General character ranking for the current game content.
          </p>
          <p className={styles.note}>
            💡 A tier list é baseada no desempenho geral em Spiral Abyss. Admin pode definir o tier de cada personagem.
          </p>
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
                        <a
                          key={c.slug}
                          href={`/characters/${c.slug}`}
                          id={`tier-${tier.id}-${c.slug}`}
                          className={styles.charChip}
                          title={`${c.namePt ?? c.name} — ${c.element}`}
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
                          <span className={styles.chipName}>{c.namePt ?? c.name}</span>
                          <div
                            className={styles.chipRarity}
                            style={{ background: c.rarity === 5 ? 'rgba(200,170,90,0.3)' : 'rgba(161,118,209,0.3)' }}
                          >
                            {c.rarity}★
                          </div>
                        </a>
                      )
                    })
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Unranked */}
        {unranked.length > 0 && (
          <div className={styles.unranked}>
            <h2 className={styles.unrankedTitle}>Sem ranking / Unranked</h2>
            <div className={styles.unrankedGrid}>
              {unranked.map((c) => (
                <a
                  key={c.slug}
                  href={`/characters/${c.slug}`}
                  id={`tier-unranked-${c.slug}`}
                  className={styles.charChip}
                  title={c.namePt ?? c.name}
                >
                  {c.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.thumbnail} alt={c.name} className={styles.chipImg} />
                  ) : (
                    <div className={styles.chipPlaceholder}>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.6rem' }}>?</span>
                    </div>
                  )}
                  <span className={styles.chipName}>{c.namePt ?? c.name}</span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
