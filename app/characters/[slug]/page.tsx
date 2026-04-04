import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { connectDB } from '@/lib/db'
import Character from '@/lib/models/Character'
import styles from './character.module.css'

interface Props { params: Promise<{ slug: string }> }

async function getCharacter(slug: string) {
  try {
    await connectDB()
    return await Character.findOne({ slug }).lean()
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const character = await getCharacter(slug)
  if (!character) return { title: 'Personagem não encontrado' }
  return {
    title: `${character.name}`,
    description: character.descriptionPt ?? character.description,
  }
}

const ELEMENT_COLORS: Record<string, string> = {
  Pyro: '#ef7a40', Hydro: '#31a2f4', Anemo: '#5ec49a',
  Geo: '#c8a835', Electro: '#a176d1', Cryo: '#7cc49e', Dendro: '#7abf2e',
}

export default async function CharacterDetailPage({ params }: Props) {
  const { slug } = await params
  const character = await getCharacter(slug)
  if (!character) notFound()

  const elColor = ELEMENT_COLORS[character.element] ?? '#888'
  const starChar = '★'

  return (
    <div className={styles.page}>
      {/* HERO */}
      <section
        className={styles.hero}
        style={{ '--el-color': elColor } as React.CSSProperties}
        aria-labelledby="character-name"
      >
        <div className={styles.heroBg} aria-hidden="true" />

        <div className={styles.heroInner + ' container'}>
          {/* Splash Art */}
          <div className={styles.splashWrap}>
            {character.splashArt ? (
              <Image
                src={character.splashArt}
                alt={character.name}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className={styles.splashImg}
                priority
              />
            ) : (
              <div
                className={styles.splashPlaceholder}
                style={{ background: `linear-gradient(135deg, ${elColor}22, ${elColor}44)` }}
              />
            )}
          </div>

          {/* Info */}
          <div className={styles.heroInfo}>
            <Link href="/characters" className={styles.back}>← Personagens / Characters</Link>

            {/* Element + rarity */}
            <div className={styles.badges}>
              <span
                className={styles.elementBadge}
                style={{ background: `${elColor}22`, border: `1px solid ${elColor}55`, color: elColor }}
              >
                {character.element}
              </span>
              <span className={styles.stars} aria-label={`${character.rarity} estrelas`}>
                {Array.from({ length: character.rarity }).map((_, i) => (
                  <span key={i} style={{ color: character.rarity === 4 ? '#b8a9f0' : 'var(--color-gold)' }}>
                    {starChar}
                  </span>
                ))}
              </span>
            </div>

            <h1 id="character-name" className={styles.name}>{character.name}</h1>
            {character.namePt && character.namePt !== character.name && (
              <p className={styles.namePt}>{character.namePt}</p>
            )}

            <div className={styles.meta}>
              <div className={styles.metaItem}>
                <span className={styles.metaLabel}>Arma / Weapon</span>
                <span className={styles.metaValue}>{character.weaponType}</span>
              </div>
              {character.region && (
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Região / Region</span>
                  <span className={styles.metaValue}>{character.region}</span>
                </div>
              )}
              {character.constellation && (
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Constelação / Constellation</span>
                  <span className={styles.metaValue}>{character.constellation}</span>
                </div>
              )}
            </div>

            {/* Base stats */}
            {(character.baseHp || character.baseAtk || character.baseDef) && (
              <div className={styles.stats}>
                <h3 className={styles.statsTitle}>Stats Base (Lv. 1)</h3>
                <div className={styles.statsGrid}>
                  {character.baseHp && (
                    <div className={styles.statItem}>
                      <span className={styles.statLabel}>HP</span>
                      <span className={styles.statValue}>{character.baseHp.toLocaleString()}</span>
                    </div>
                  )}
                  {character.baseAtk && (
                    <div className={styles.statItem}>
                      <span className={styles.statLabel}>ATK</span>
                      <span className={styles.statValue}>{character.baseAtk}</span>
                    </div>
                  )}
                  {character.baseDef && (
                    <div className={styles.statItem}>
                      <span className={styles.statLabel}>DEF</span>
                      <span className={styles.statValue}>{character.baseDef}</span>
                    </div>
                  )}
                  {character.ascensionStat && (
                    <div className={styles.statItem}>
                      <span className={styles.statLabel}>Asc. Stat</span>
                      <span className={styles.statValue}>{character.ascensionStat}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* DESCRIPTION */}
      {(character.descriptionPt || character.description) && (
        <section className="container section" aria-labelledby="desc-heading">
          <div className={styles.descCard + ' glass-card'} style={{ padding: 'var(--space-8)' }}>
            <h2 id="desc-heading" className={styles.sectionTitle}>Sobre / About</h2>
            <div className="divider-gold" style={{ margin: 'var(--space-3) 0 var(--space-6)' }} />
            {character.descriptionPt && <p className={styles.desc}>{character.descriptionPt}</p>}
            {character.description && character.description !== character.descriptionPt && (
              <p className={styles.descEn}>{character.description}</p>
            )}
          </div>
        </section>
      )}

      {/* BUILDS */}
      {character.builds && character.builds.length > 0 && (
        <section className="container" style={{ paddingBottom: 'var(--space-16)' }} aria-labelledby="builds-heading">
          <h2 id="builds-heading" className={styles.sectionTitle}>
            Builds Recomendadas / <span className="text-gold">Recommended Builds</span>
          </h2>
          <div className="divider-gold" style={{ margin: 'var(--space-3) 0 var(--space-8)' }} />

          <div className={styles.buildsGrid}>
            {character.builds.map((build, i) => (
              <div key={i} className={styles.buildCard + ' glass-card'} style={{ padding: 'var(--space-6)' }}>
                <h3 className={styles.buildName}>{build.namePt ?? build.name}</h3>

                <div className={styles.buildSection}>
                  <span className={styles.buildLabel}>Artefatos / Artifacts</span>
                  {build.artifacts.map((a, j) => (
                    <p key={j} className={styles.buildItem}>• {a}</p>
                  ))}
                </div>

                <div className={styles.buildSection}>
                  <span className={styles.buildLabel}>Armas / Weapons</span>
                  {build.weapons.map((w, j) => (
                    <p key={j} className={styles.buildItem}>• {w}</p>
                  ))}
                </div>

                {build.mainStats && (
                  <div className={styles.buildSection}>
                    <span className={styles.buildLabel}>Stats Principais</span>
                    <p className={styles.buildItem}>⏳ Ampulheta: {build.mainStats.sands}</p>
                    <p className={styles.buildItem}>🏆 Cálice: {build.mainStats.goblet}</p>
                    <p className={styles.buildItem}>👑 Coroa: {build.mainStats.circlet}</p>
                  </div>
                )}

                {build.substats && build.substats.length > 0 && (
                  <div className={styles.buildSection}>
                    <span className={styles.buildLabel}>Substats</span>
                    <p className={styles.buildItem}>{build.substats.join(' › ')}</p>
                  </div>
                )}

                {(build.notesPt ?? build.notes) && (
                  <div className={styles.buildSection}>
                    <span className={styles.buildLabel}>Notas / Notes</span>
                    <p className={styles.buildNote}>{build.notesPt ?? build.notes}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TALENTS */}
      {character.talents && character.talents.length > 0 && (
        <section className="container" style={{ paddingBottom: 'var(--space-16)' }} aria-labelledby="talents-heading">
          <h2 id="talents-heading" className={styles.sectionTitle}>
            Talentos / <span className="text-gold">Talents</span>
          </h2>
          <div className="divider-gold" style={{ margin: 'var(--space-3) 0 var(--space-8)' }} />
          <div className={styles.talentsGrid}>
            {character.talents.map((talent, i) => (
              <div key={i} className={styles.talentCard + ' glass-card'} style={{ padding: 'var(--space-6)' }}>
                <span className={styles.talentType}>{talent.type}</span>
                <h3 className={styles.talentName}>{talent.namePt ?? talent.name}</h3>
                <p className={styles.talentDesc}>{talent.descriptionPt ?? talent.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
