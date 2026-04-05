'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useLanguage } from '@/lib/LanguageContext'
import ItemChip, { ItemData } from '@/components/ItemChip/ItemChip'
import ReactMarkdown from 'react-markdown'
import { StarIcon, ArrowRightIcon } from '@/components/Icons/Icons'
import styles from './character.module.css'

const ELEMENT_COLORS: Record<string, string> = {
  Pyro: '#ef7a40', Hydro: '#31a2f4', Anemo: '#4ec99a',
  Geo: '#c8a835',  Electro: '#a176d1', Cryo: '#7cc9e5', Dendro: '#79c41e',
}

interface Weapon {
  slug: string; name: string; namePt?: string; type: string; rarity: number
  baseAtk?: number; maxAtk?: number; subStat?: string; subStatValue?: string
  passive?: string; passivePt?: string; thumbnail?: string
}

interface Artifact {
  slug: string; name: string; namePt?: string; thumbnail?: string
  set2Bonus?: string; set2BonusPt?: string
  set4Bonus?: string; set4BonusPt?: string
}

interface BuildData {
  name?: string; namePt?: string; priority?: number
  artifacts?: string[]; weapons?: string[]
  mainStats?: { sands?: string; goblet?: string; circlet?: string }
  substats?: string[]
  teamComp?: { role?: string; options?: string | string[]; notes?: string }[]
  notes?: string; notesPt?: string
}

interface TalentData {
  type?: string; name?: string; namePt?: string; description?: string; descriptionPt?: string
  table?: { label: string; values: string[] }[]
}

interface CharacterData {
  slug: string; name: string; namePt?: string
  element: string; weaponType: string; rarity: number
  region?: string; regionPt?: string; thumbnail?: string; splashArt?: string
  description?: string; descriptionPt?: string
  constellation?: string; constellationPt?: string;  ascensionStat?: string
  statTable?: { label: string; values: string[] }[]
  builds?: BuildData[]; talents?: TalentData[]
}

interface Props {
  ch: CharacterData
  weapons: Weapon[]
  artifacts: Artifact[]
  materials: any[]
  mobs?: any[]
}

export default function CharacterPageClient({ ch, weapons, artifacts, materials, mobs = [] }: Props) {
  const { lang, t } = useLanguage()

  const weaponMap = new Map(weapons.map((w) => [w.name.toLowerCase(), w]))
  const artifactMap = new Map(artifacts.map((a) => [a.name.toLowerCase(), a]))
  const mobsMap = new Map(mobs.map((m) => [m.slug, m]))
  const elColor = ELEMENT_COLORS[ch.element] ?? '#888'
  const is5Star = ch.rarity === 5

  const escapeRegExp = (string: string) => string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const renderAscensionCell = (val: string, isLastCol: boolean) => {
    if (!isLastCol || !materials?.length) return val;
    let elements: React.ReactNode[] = [val];
    const sortedMats = [...materials].sort((a, b) => b.name.length - a.name.length);
    
    sortedMats.forEach(mat => {
      elements = elements.flatMap(el => {
        if (typeof el !== 'string') return el;
        // Search by English name first, followed by optional space and optional quantity number
        const regex = new RegExp(`(${escapeRegExp(mat.name)})\\s*([\\d,]+)?`, 'gi');
        const parts = el.split(regex);
        const newEl: React.ReactNode[] = [];
        
        for (let i = 0; i < parts.length; i += 3) {
          if (parts[i]) newEl.push(parts[i]);
          
          if (i + 1 < parts.length && parts[i + 1]) {
            const qty = parts[i + 2];
            const mappedMat: ItemData = {
              kind: 'item',
              slug: mat.slug ?? mat.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
              name: mat.name,
              namePt: mat.namePt,
              thumbnail: mat.thumbnail,
              description: mat.description,
              descriptionPt: mat.descriptionPt,
              droppedBy: mat.droppedBy?.map((d: any) => ({
                dropRate: d.dropRate,
                mob: mobsMap.get(d.mobSlug) || { name: d.mobSlug.split('-').map((x: string) => x.charAt(0).toUpperCase() + x.slice(1)).join(' ') }
              }))
            }

            newEl.push(
              <ItemChip 
                key={`${mat.slug}-${i}`} 
                name={mat.name} 
                index={i} 
                item={mappedMat} 
                inlineMode 
                qty={qty} 
              />
            );
          }
        }
        return newEl;
      });
    });
    
    return <span className={styles.matCellWrap}>{elements}</span>;
  }

  // Pre-calculate rowspans to merge cells dynamically (mimics Fandom Wiki structure)
  const statGrid = ch.statTable?.map(row => [row.label, ...row.values]) || [];
  const cellSpans = statGrid.map(row => row.map(() => 1));

  if (statGrid.length > 0) {
    for (let r = 1; r < statGrid.length; r++) {
      if (statGrid[r][0] !== '') {
        let subRowsCount = 0;
        for (let nextR = r + 1; nextR < statGrid.length; nextR++) {
          if (statGrid[nextR][0] === '') subRowsCount++;
          else break;
        }

        if (subRowsCount > 0) {
          for (let c = 0; c < statGrid[r].length; c++) {
            let allEmpty = true;
            for (let nextR = r + 1; nextR <= r + subRowsCount; nextR++) {
              if (statGrid[nextR][c] !== '') {
                allEmpty = false; break;
              }
            }
            if (allEmpty) {
              cellSpans[r][c] = 1 + subRowsCount;
              for (let nextR = r + 1; nextR <= r + subRowsCount; nextR++) {
                cellSpans[nextR][c] = 0;
              }
            }
          }
        }
      }
    }
  }

  return (
    <div className={styles.page}>

      {/* ══════════ HERO ══════════ */}
      <section
        className={styles.hero}
        style={{ '--el': elColor } as React.CSSProperties}
        aria-labelledby="char-name"
      >
        <div className={styles.heroBg} aria-hidden="true" />
        <div className={styles.heroGradient} aria-hidden="true" />

        {ch.splashArt && (
          <div className={styles.splashOverlay} aria-hidden="true">
            <Image
              src={ch.splashArt}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 55vw"
              className={styles.splashImg}
              priority
            />
          </div>
        )}

        <div className={`${styles.heroInner} container`}>
          <div className={styles.heroContent}>
            <Link href="/characters" className={styles.back}>
              <ArrowRightIcon size={14} style={{ transform: 'rotate(180deg)' }} />
              {t('Personagens', 'Characters')}
            </Link>

            <div className={styles.topRow}>
              <span className={styles.elementChip} style={{ background: `${elColor}20`, color: elColor, border: `1px solid ${elColor}50` }}>
                {ch.element}
              </span>
              <span className={styles.rarityChip} style={{ color: is5Star ? 'var(--color-gold)' : '#8b7bc8' }}>
                {Array.from({ length: ch.rarity }).map((_, i) => <StarIcon key={i} size={13} />)}
              </span>
            </div>

            <h1 id="char-name" className={styles.name}>
              {t(ch.namePt, ch.name) || ch.name}
            </h1>
            {ch.namePt && ch.namePt !== ch.name && lang === 'en' && (
              <p className={styles.namePt}>{ch.namePt}</p>
            )}
            {lang === 'pt' && ch.name !== ch.namePt && (
              <p className={styles.namePt} style={{ fontSize: '0.85rem', opacity: 0.5 }}>{ch.name}</p>
            )}

          {/* Quick info */}
            <dl className={styles.statRow}>
              {[
                { label: t('Arma', 'Weapon'),           value: ch.weaponType },
                (ch.region || ch.regionPt) && { label: t('Região', 'Region'), value: t(ch.regionPt, ch.region) },
                ch.ascensionStat && { label: t('Ascensão', 'Ascension'), value: ch.ascensionStat },
                (ch.constellation || ch.constellationPt) && { label: t('Constelação', 'Constellation'), value: t(ch.constellationPt, ch.constellation) },
              ].filter(Boolean).map((s: any) => (
                <div key={s.label} className={styles.statItem}>
                  <dt className={styles.statLabel}>{s.label}</dt>
                  <dd className={styles.statValue}>{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* ══════════ ASCENSION STATS (outside hero to avoid layout shift) ══════════ */}
      {(ch.statTable?.length ?? 0) > 0 && (
        <div className={`${styles.ascensionTableSection} container`}>
          <details className={styles.heroStatsTableWrap}>
            <summary className={styles.talentTableSummary} style={{ background: 'rgba(0,0,0,0.2)', color: 'var(--text-primary)', borderRadius: 'var(--radius-md)' }}>
              {t('Estatísticas de Ascensão', 'Ascension Stats')}
            </summary>
            <div className={styles.talentTableInner} style={{ position: 'relative', zIndex: 10 }}>
              <table className={styles.talentTable}>
                <tbody>
                  {ch.statTable!.map((row, rIdx) => {
                    const labelSpan = cellSpans[rIdx]?.[0];
                    return (
                      <tr key={rIdx}>
                        {labelSpan > 0 && (
                          <td 
                            rowSpan={labelSpan > 1 ? labelSpan : undefined} 
                            className={styles.talentTableLabel} 
                            style={{ background: 'rgba(0,0,0,0.3)', verticalAlign: labelSpan > 1 ? 'middle' : 'auto' }}
                          >
                            {row.label}
                          </td>
                        )}
                        {row.values.map((val, cIdx) => {
                          const span = cellSpans[rIdx]?.[cIdx + 1];
                          if (span === 0) return null;
                          return (
                            <td 
                              key={cIdx} 
                              rowSpan={span > 1 ? span : undefined} 
                              style={{ 
                                borderColor: 'rgba(255,255,255,0.05)', 
                                verticalAlign: span > 1 ? 'middle' : 'inherit',
                                overflow: 'visible',
                              }}
                            >
                              {renderAscensionCell(val, cIdx === row.values.length - 1)}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </details>
        </div>
      )}

      {/* ══════════ DESCRIPTION ══════════ */}
      {(ch.descriptionPt || ch.description) && (
        <div className="container" style={{ paddingTop: 'var(--space-10)' }}>
          <div className={styles.descCard}>
            <p className={styles.desc}>{t(ch.descriptionPt, ch.description)}</p>
            {lang === 'pt' && ch.description && ch.description !== ch.descriptionPt && (
              <p className={styles.descEn}>{ch.description}</p>
            )}
          </div>
        </div>
      )}

      {/* ══════════ BUILDS ══════════ */}
      {(ch.builds?.length ?? 0) > 0 && (
        <section className="container" style={{ paddingTop: 'var(--space-12)', paddingBottom: 'var(--space-4)' }} aria-labelledby="builds-h">
          <h2 id="builds-h" className={styles.sectionTitle}>{t('Builds Recomendadas', 'Recommended Builds')}</h2>
          <p className={styles.sectionSub}>{t('Ordenadas por prioridade — melhor primeiro', 'Ordered by priority — best first')}</p>

          <div className={styles.buildsGrid}>
            {ch.builds!.map((build, i) => (
              <div key={i} className={`${styles.buildCard} ${i === 0 ? styles.buildBest : ''}`}>
                {i === 0 && <div className={styles.bestBadge}>Best In Slot</div>}
                <h3 className={styles.buildName}>{t(build.namePt, build.name)}</h3>

                {/* Artifacts */}
                {(build.artifacts?.length ?? 0) > 0 && (
                  <div className={styles.buildBlock}>
                    <p className={styles.blockLabel}>{t('Artefatos', 'Artifacts')}</p>
                    <div className={styles.weaponList}>
                      {build.artifacts!.map((aName, j) => {
                        const matched = artifactMap.get(aName.toLowerCase())
                        const itemData: ItemData | undefined = matched ? {
                          kind: 'artifact', slug: matched.slug, name: matched.name, namePt: matched.namePt,
                          rarity: 5, thumbnail: matched.thumbnail,
                          set2Bonus: matched.set2Bonus, set2BonusPt: matched.set2BonusPt,
                          set4Bonus: matched.set4Bonus, set4BonusPt: matched.set4BonusPt
                        } : undefined
                        return <ItemChip key={j} name={aName} index={j} item={itemData} />
                      })}
                    </div>
                  </div>
                )}

                {/* Weapons */}
                {(build.weapons?.length ?? 0) > 0 && (
                  <div className={styles.buildBlock}>
                    <p className={styles.blockLabel}>{t('Armas (prioridade)', 'Weapons (priority)')}</p>
                    <div className={styles.weaponList}>
                      {build.weapons!.map((wName, j) => {
                        const matched = weaponMap.get(wName.toLowerCase())
                        const itemData: ItemData | undefined = matched ? {
                          kind: 'weapon', slug: matched.slug, name: matched.name, namePt: matched.namePt,
                          rarity: matched.rarity, thumbnail: matched.thumbnail,
                          weaponType: matched.type, baseAtk: matched.baseAtk, maxAtk: matched.maxAtk,
                          subStat: matched.subStat, subStatValue: matched.subStatValue,
                          passive: matched.passive, passivePt: matched.passivePt
                        } : undefined
                        return <ItemChip key={j} name={wName} index={j} item={itemData} />
                      })}
                    </div>
                  </div>
                )}

                {/* Main stats */}
                {build.mainStats && (
                  <div className={styles.buildBlock}>
                    <p className={styles.blockLabel}>{t('Stats Principais', 'Main Stats')}</p>
                    <div className={styles.mainStatsGrid}>
                      {[
                        { slot: t('Ampulheta', 'Hourglass'), val: build.mainStats.sands },
                        { slot: t('Cálice', 'Goblet'),      val: build.mainStats.goblet },
                        { slot: t('Coroa', 'Crown'),         val: build.mainStats.circlet },
                      ].map(({ slot, val }) => val && (
                        <div key={slot} className={styles.mainStatItem}>
                          <span className={styles.mainStatSlot}>{slot}</span>
                          <span className={styles.mainStatVal}>{val}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Substats */}
                {(build.substats?.length ?? 0) > 0 && (
                  <div className={styles.buildBlock}>
                    <p className={styles.blockLabel}>Substats</p>
                    <div className={styles.substats}>
                      {build.substats!.map((s, j) => <span key={j} className={styles.substatChip}>{s}</span>)}
                    </div>
                  </div>
                )}

                {/* Team comp */}
                {(build.teamComp?.length ?? 0) > 0 && (
                  <div className={styles.buildBlock}>
                    <p className={styles.blockLabel}>{t('Composição de Time', 'Team Composition')}</p>
                    <div className={styles.teamGrid}>
                      {build.teamComp!.map((slot, j) => (
                        <div key={j} className={styles.teamSlot}>
                          <span className={styles.teamRole}>{slot.role}</span>
                          <span className={styles.teamOptions}>
                            {Array.isArray(slot.options) ? slot.options.join(' / ') : slot.options}
                          </span>
                          {slot.notes && <span className={styles.teamNote}>{slot.notes}</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {(build.notesPt ?? build.notes) && (
                  <p className={styles.buildNote}>{t(build.notesPt, build.notes)}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ══════════ TALENTS ══════════ */}
      {(ch.talents?.length ?? 0) > 0 && (
        <section className="container" style={{ paddingTop: 'var(--space-12)', paddingBottom: 'var(--space-16)' }} aria-labelledby="talents-h">
          <h2 id="talents-h" className={styles.sectionTitle}>{t('Talentos', 'Talents')}</h2>

          <div className={styles.talentsGrid}>
            {ch.talents!.map((talent, i) => (
              <div key={i} className={styles.talentCard}>
                <span className={styles.talentType}>{talent.type}</span>
                <h3 className={styles.talentName}>{t(talent.namePt, talent.name)}</h3>
                {(talent.descriptionPt ?? talent.description) && (
                  <div className={styles.talentDesc}>
                    <ReactMarkdown>{t(talent.descriptionPt, talent.description)}</ReactMarkdown>
                  </div>
                )}
                {(talent.table?.length ?? 0) > 0 && (
                  <details className={styles.talentTableWrap}>
                    <summary className={styles.talentTableSummary}>{t('Ver Detalhes da Habilidade', 'View Skill Details')}</summary>
                    <div className={styles.talentTableInner}>
                      <table className={styles.talentTable}>
                        <tbody>
                          {talent.table!.map((row, rIdx) => (
                            <tr key={rIdx}>
                              <td className={styles.talentTableLabel}>{row.label}</td>
                              {row.values.map((val, cIdx) => (
                                <td key={cIdx}>{val}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </details>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
