import type { Metadata } from 'next'
import Image from 'next/image'
import { connectDB } from '@/lib/db'
import Weapon from '@/lib/models/Weapon'
import styles from './weapons.module.css'

export const metadata: Metadata = {
  title: 'Armas / Weapons',
  description: 'Lista completa de armas de Genshin Impact. Complete weapons list for Genshin Impact.',
}

const RARITY_COLORS: Record<number, string> = {
  5: '#c8aa5a',
  4: '#b8a9f0',
  3: '#6fb7e0',
  2: '#77c472',
  1: '#aaa',
}

const WEAPON_TYPES = ['Sword', 'Claymore', 'Polearm', 'Bow', 'Catalyst']
const WEAPON_LABELS_PT: Record<string, string> = {
  Sword: 'Espada', Claymore: 'Claymore', Polearm: 'Lança', Bow: 'Arco', Catalyst: 'Catalisador',
}

async function getWeapons() {
  try {
    await connectDB()
    return await Weapon.find({}).sort({ rarity: -1, name: 1 }).lean()
  } catch { return [] }
}

export default async function WeaponsPage() {
  const weapons = await getWeapons()

  const byType = WEAPON_TYPES.reduce<Record<string, typeof weapons>>((acc, t) => {
    acc[t] = weapons.filter((w) => w.type === t)
    return acc
  }, {})

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className="container">
          <span className={styles.eyebrow}>Genshin Impact</span>
          <h1 className={styles.title}>Armas / <span className="text-gold">Weapons</span></h1>
          <p className={styles.subtitle}>
            Lista completa de armas, ordenadas por tipo e raridade.
            <br />
            Complete weapon list, sorted by type and rarity.
          </p>
        </div>
      </div>

      <div className="container section">
        {WEAPON_TYPES.map((type) => {
          const list = byType[type]
          if (!list || list.length === 0) return null
          return (
            <section key={type} className={styles.typeSection} aria-labelledby={`type-${type}`}>
              <h2 id={`type-${type}`} className={styles.typeTitle}>
                {WEAPON_LABELS_PT[type]} / <span className="text-gold">{type}</span>
              </h2>
              <div className="divider-gold" style={{ margin: 'var(--space-3) 0 var(--space-6)' }} />

              <div className={styles.weaponGrid}>
                {list.map((w) => (
                  <div
                    key={w.slug}
                    id={`weapon-${w.slug}`}
                    className={styles.weaponCard + ' glass-card'}
                    style={{ '--rarity-color': RARITY_COLORS[w.rarity] ?? '#888' } as React.CSSProperties}
                  >
                    <div className={styles.weaponRarityBar} />
                    <div className={styles.weaponTop}>
                      {w.thumbnail ? (
                        <Image src={w.thumbnail} alt={w.name} width={64} height={64} className={styles.weaponImg} />
                      ) : (
                        <div className={styles.weaponImgPlaceholder} />
                      )}
                      <div className={styles.weaponInfo}>
                        <p className={styles.weaponName}>{w.namePt ?? w.name}</p>
                        {w.namePt && w.namePt !== w.name && (
                          <p className={styles.weaponNameEn}>{w.name}</p>
                        )}
                        <div className={styles.weaponStars}>
                          {Array.from({ length: w.rarity }).map((_, i) => (
                            <span key={i} style={{ color: RARITY_COLORS[w.rarity] ?? '#888', fontSize: '0.7rem' }}>★</span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {(w.baseAtk || w.subStat) && (
                      <div className={styles.weaponStats}>
                        {w.baseAtk && (
                          <span className={styles.weaponStat}>
                            <span className={styles.statKey}>ATK Base</span> {w.baseAtk}
                          </span>
                        )}
                        {w.subStat && (
                          <span className={styles.weaponStat}>
                            <span className={styles.statKey}>{w.subStat}</span> {w.subStatValue}
                          </span>
                        )}
                      </div>
                    )}

                    {(w.passivePt ?? w.passive) && (
                      <p className={styles.weaponPassive}>{w.passivePt ?? w.passive}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )
        })}

        {weapons.length === 0 && (
          <div style={{ textAlign: 'center', padding: 'var(--space-16)', color: 'var(--text-muted)' }}>
            <p>Nenhuma arma cadastrada ainda. / No weapons added yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}
