'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useLanguage } from '@/lib/LanguageContext'
import { UI } from '@/lib/uiStrings'
import type { LangMap } from '@/lib/uiStrings'
import ItemChip, { type ItemData } from '@/components/ItemChip/ItemChip'
import { StarIcon, ArrowRightIcon, GemIcon } from '@/components/Icons/Icons'
import CharSkillChip from '@/components/CharSkillChip/CharSkillChip'
import { RichText } from '@/lib/richText'
import styles from './weapon.module.css'

const RARITY_COLOR: Record<number, string> = {
  5: '#c8a85a', 4: '#8b7bc8', 3: '#5b8dee', 2: '#4ec99a', 1: '#888',
}

const WEAPON_LABELS: Record<string, LangMap> = {
  Sword:    UI.weapon_sword,
  Claymore: UI.weapon_claymore,
  Polearm:  UI.weapon_polearm,
  Bow:      UI.weapon_bow,
  Catalyst: UI.weapon_catalyst,
}

// "+" level labels that map to ascension phases 1–6
const ASCENSION_LABELS = ['Lv. 20+', 'Lv. 40+', 'Lv. 50+', 'Lv. 60+', 'Lv. 70+', 'Lv. 80+']

interface StatRow { level: string; atk: string; subStat?: string }
interface AscPhase {
  phase: number; levelCap: number; mora: number
  materials: { itemSlug: string; quantity: number }[]
}
interface WeaponData {
  slug: string; name: string; namePt?: string; nameJa?: string; nameZh?: string
  type: string; rarity: number
  baseAtk?: number; maxAtk?: number
  subStat?: string; subStatValue?: string
  passive?: string; passivePt?: string; passiveJa?: string; passiveZh?: string
  thumbnail?: string
  statTable?: StatRow[]
  ascensionPhases?: AscPhase[]
  ascensionMaterials?: { itemSlug: string; amount?: number }[]
}
interface ItemInfo {
  slug: string; name: string; namePt?: string; nameJa?: string; nameZh?: string
  thumbnail?: string; rarity?: number
  description?: string; descriptionPt?: string; descriptionJa?: string; descriptionZh?: string
  droppedBy?: { mobSlug: string; dropRate: string }[]
}
interface MobInfo { slug: string; name: string; namePt?: string; nameJa?: string; nameZh?: string; thumbnail?: string }
type TalentPreview = { type: string; name: string; icon?: string; videoUrl?: string }
interface CharInfo { slug: string; name: string; namePt?: string; nameJa?: string; nameZh?: string; thumbnail?: string; element?: string; rarity?: number; weaponType?: string; tier?: string; talents?: TalentPreview[] }

interface Props { weapon: WeaponData; items: ItemInfo[]; mobs: MobInfo[]; characters?: CharInfo[] }

export default function WeaponPageClient({ weapon, items, mobs, characters = [] }: Props) {
  const { lang, t } = useLanguage()

  function localize(en?: string, pt?: string, ja?: string, zh?: string): string | undefined {
    if (lang === 'pt') return pt ?? en
    if (lang === 'ja') return ja ?? en
    if (lang === 'zh') return zh ?? en
    return en
  }

  const rarityColor = RARITY_COLOR[weapon.rarity] ?? '#888'
  const itemMap     = new Map(items.map(i => [i.slug, i]))
  const mobsMap     = new Map(mobs.map(m => [m.slug, m]))

  const localName = localize(weapon.name, weapon.namePt, weapon.nameJa, weapon.nameZh) ?? weapon.name

  function toItemData(info: ItemInfo): ItemData {
    return {
      kind: 'item',
      slug: info.slug,
      name: info.name, namePt: info.namePt, nameJa: info.nameJa, nameZh: info.nameZh,
      thumbnail: info.thumbnail,
      rarity: info.rarity,
      description: info.description, descriptionPt: info.descriptionPt,
      descriptionJa: info.descriptionJa, descriptionZh: info.descriptionZh,
      droppedBy: info.droppedBy?.map(d => {
        const mob = mobsMap.get(d.mobSlug)
        return {
          dropRate: d.dropRate,
          mob: mob
            ? { name: mob.name, namePt: mob.namePt, nameJa: mob.nameJa, nameZh: mob.nameZh, thumbnail: mob.thumbnail }
            : { name: d.mobSlug },
        }
      }),
    }
  }

  const moraInfo     = itemMap.get('mora')
  const moraItemData = moraInfo ? toItemData(moraInfo) : undefined

  // Pick localized passive then split "EffectName: description" format
  const localPassive = localize(weapon.passive, weapon.passivePt, weapon.passiveJa, weapon.passiveZh)
  const passiveMatch = localPassive?.match(/^([^:]+):\s*([\s\S]+)$/)
  const effectName   = passiveMatch?.[1]?.trim()
  const effectDesc   = passiveMatch?.[2]?.trim() ?? localPassive

  const hasStatTable = (weapon.statTable?.length  ?? 0) > 0
  const hasPhases    = (weapon.ascensionPhases?.length ?? 0) > 0
  const showMerged   = hasStatTable && hasPhases

  const phaseByLabel = new Map<string, AscPhase>()
  weapon.ascensionPhases?.forEach((p, i) => {
    if (ASCENSION_LABELS[i]) phaseByLabel.set(ASCENSION_LABELS[i], p)
  })

  const totalMora = (weapon.ascensionPhases ?? []).reduce((s, p) => s + p.mora, 0)
  const totalMatsMap = new Map<string, { itemSlug: string; quantity: number }>()
  ;(weapon.ascensionPhases ?? []).forEach(p => {
    p.materials.forEach(m => {
      const ex = totalMatsMap.get(m.itemSlug)
      if (ex) ex.quantity += m.quantity
      else totalMatsMap.set(m.itemSlug, { ...m })
    })
  })
  const totalMats = Array.from(totalMatsMap.values())

  const statColCount = 2 + (weapon.subStat ? 1 : 0)

  return (
    <div className={styles.page}>

      {/* ══════════ HERO ══════════ */}
      <section
        className={styles.hero}
        style={{ '--rarity': rarityColor } as React.CSSProperties}
      >
        <div className={styles.heroBg} aria-hidden="true" />
        <div className={`${styles.heroInner} container`}>
          <Link href="/weapons" className={styles.back}>
            <ArrowRightIcon size={14} style={{ transform: 'rotate(180deg)' }} />
            {t(UI.weapon_back)}
          </Link>
          <div className={styles.heroContent}>
            <div className={styles.iconWrap}>
              {weapon.thumbnail ? (
                <Image src={weapon.thumbnail} alt={weapon.name} fill sizes="120px" className={styles.icon} />
              ) : (
                <div className={styles.iconPlaceholder} />
              )}
              <div className={styles.rarityBar} style={{ background: rarityColor }} />
            </div>
            <div className={styles.heroInfo}>
              <div className={styles.topRow}>
                <span className={styles.typeBadge}>
                  {t(WEAPON_LABELS[weapon.type] ?? UI.weapon_back)}
                </span>
                <span className={styles.rarityStars} style={{ color: rarityColor }}>
                  {Array.from({ length: weapon.rarity }).map((_, i) => <StarIcon key={i} size={13} />)}
                </span>
              </div>
              <h1 className={styles.name}>{localName}</h1>
              <dl className={styles.statsStrip}>
                {weapon.maxAtk && (
                  <div className={styles.statItem}>
                    <dt className={styles.statLabel}>ATK Lv.90</dt>
                    <dd className={styles.statValue}>{weapon.maxAtk}</dd>
                  </div>
                )}
                {weapon.subStat && (
                  <div className={styles.statItem}>
                    <dt className={styles.statLabel}>{weapon.subStat} Lv.90</dt>
                    <dd className={styles.statValue}>{weapon.subStatValue ?? '—'}</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════ BODY ══════════ */}
      <div className="container" style={{ paddingTop: 'var(--space-10)', paddingBottom: 'var(--space-16)' }}>

        {/* ── PASSIVE ── */}
        {effectDesc && (
          <div
            className={`${styles.passiveCard} selectable`}
            style={{ '--rarity': rarityColor } as React.CSSProperties}
          >
            <span className={styles.passiveLabel}>{t(UI.weapon_passive)}</span>
            {effectName && <h2 className={styles.passiveName}>{effectName}</h2>}
            <p className={styles.passiveDesc}><RichText text={effectDesc} /></p>
          </div>
        )}

        {/* ── USED BY ── */}
        {characters.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t(UI.weapon_used_by)}</h2>
            <div className={styles.charGrid}>
              {characters.map(ch => (
                <CharSkillChip
                  key={ch.slug}
                  slug={ch.slug}
                  displayName={localize(ch.name, ch.namePt, ch.nameJa, ch.nameZh) ?? ch.name}
                  thumbnail={ch.thumbnail}
                  element={ch.element}
                  rarity={ch.rarity}
                  weaponType={ch.weaponType}
                  tier={ch.tier}
                  talents={ch.talents}
                />
              ))}
            </div>
          </section>
        )}

        {/* ══════════ MERGED TABLE (stats + ascension) ══════════ */}
        {showMerged && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t(UI.weapon_stats_asc)}</h2>
            <p className={styles.sectionSub}>{t(UI.weapon_attrs_lv)}</p>
            <div className={styles.mergedTableWrap}>
              <table className={styles.mergedTable}>
                <thead>
                  <tr>
                    <th className={styles.levelCol}>{t(UI.weapon_level)}</th>
                    <th className={styles.atkCol}>ATK</th>
                    {weapon.subStat && <th className={styles.substatCol}>{weapon.subStat}</th>}
                    <th className={styles.moraCol}>Mora</th>
                    <th className={styles.matsCol}>{t(UI.weapon_materials)}</th>
                  </tr>
                </thead>
                <tbody>
                  {weapon.statTable!.map((row, i) => {
                    const phase    = phaseByLabel.get(row.level)
                    const isAscRow = !!phase
                    return (
                      <tr key={i} className={isAscRow ? styles.ascRow : styles.statRow}>
                        <td className={styles.levelCol}>{row.level}</td>
                        <td className={styles.atkCol}>{row.atk}</td>
                        {weapon.subStat && (
                          <td className={styles.substatCol}>{row.subStat ?? '—'}</td>
                        )}
                        <td className={styles.moraCol}>
                          {phase ? (
                            <ItemChip
                              name="Mora"
                              index={0}
                              item={moraItemData}
                              inlineMode
                              qty={phase.mora.toLocaleString()}
                            />
                          ) : (
                            <span className={styles.emptyCell}>—</span>
                          )}
                        </td>
                        <td className={styles.matsCol}>
                          {phase ? (
                            <div className={styles.chipRow}>
                              {phase.materials.map((mat, j) => {
                                const info = itemMap.get(mat.itemSlug)
                                return (
                                  <ItemChip
                                    key={j}
                                    name={info?.name ?? mat.itemSlug}
                                    index={j}
                                    item={info ? toItemData(info) : undefined}
                                  />
                                )
                              })}
                            </div>
                          ) : (
                            <span className={styles.emptyCell}>—</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}

                  {/* Total row */}
                  {totalMora > 0 && (
                    <tr className={styles.totalRow}>
                      <td className={styles.levelCol} colSpan={statColCount}>
                        Total
                      </td>
                      <td className={styles.moraCol}>
                        <ItemChip
                          name="Mora"
                          index={0}
                          item={moraItemData}
                          inlineMode
                          qty={totalMora.toLocaleString()}
                        />
                      </td>
                      <td className={styles.matsCol}>
                        <div className={styles.chipRow}>
                          {totalMats.map((mat, j) => {
                            const info = itemMap.get(mat.itemSlug)
                            return (
                              <ItemChip
                                key={j}
                                name={info?.name ?? mat.itemSlug}
                                index={j}
                                item={info ? toItemData(info) : undefined}
                              />
                            )
                          })}
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Fallback: stats-only */}
        {!showMerged && hasStatTable && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t(UI.weapon_stats)}</h2>
            <p className={styles.sectionSub}>{t(UI.weapon_base_attrs)}</p>
            <div className={styles.statsTableWrap}>
              <table className={styles.statsTable}>
                <thead>
                  <tr>
                    <th className={styles.levelCol}>{t(UI.weapon_level)}</th>
                    <th>ATK</th>
                    {weapon.subStat && <th>{weapon.subStat}</th>}
                  </tr>
                </thead>
                <tbody>
                  {weapon.statTable!.map((row, i) => (
                    <tr key={i} className={row.level === 'Lv. 90' ? styles.statsRowHighlight : undefined}>
                      <td className={styles.levelCol}>{row.level}</td>
                      <td>{row.atk}</td>
                      {weapon.subStat && <td>{row.subStat ?? '—'}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Fallback: phases-only */}
        {!showMerged && hasPhases && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t(UI.weapon_asc_phases)}</h2>
            <p className={styles.sectionSub}>{t(UI.weapon_mora_mats)}</p>
            <div className={styles.phaseTableWrap}>
              <table className={styles.phaseTable}>
                <thead>
                  <tr>
                    <th className={styles.phaseNumCol}>{t(UI.weapon_phase)}</th>
                    <th className={styles.phaseLevelCol}>{t(UI.weapon_level)}</th>
                    <th className={styles.phaseMoraCol}>Mora</th>
                    <th>{t(UI.weapon_materials)}</th>
                  </tr>
                </thead>
                <tbody>
                  {weapon.ascensionPhases!.map((phase, i) => (
                    <tr key={i}>
                      <td className={styles.phaseNumCol}>{phase.phase}</td>
                      <td className={styles.phaseLevelCol}>→ Lv. {phase.levelCap}</td>
                      <td className={styles.phaseMoraCol}>
                        <ItemChip name="Mora" index={0} item={moraItemData} inlineMode qty={phase.mora.toLocaleString()} />
                      </td>
                      <td>
                        <div className={styles.chipRow}>
                          {phase.materials.map((mat, j) => {
                            const info = itemMap.get(mat.itemSlug)
                            return (
                              <ItemChip key={j} name={info?.name ?? mat.itemSlug} index={j} item={info ? toItemData(info) : undefined} />
                            )
                          })}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {totalMora > 0 && (
                    <tr className={styles.totalRow}>
                      <td className={styles.phaseNumCol} colSpan={2}>Total</td>
                      <td className={styles.phaseMoraCol}>
                        <ItemChip name="Mora" index={0} item={moraItemData} inlineMode qty={totalMora.toLocaleString()} />
                      </td>
                      <td>
                        <div className={styles.chipRow}>
                          {totalMats.map((mat, j) => {
                            const info = itemMap.get(mat.itemSlug)
                            return (
                              <ItemChip key={j} name={info?.name ?? mat.itemSlug} index={j} item={info ? toItemData(info) : undefined} />
                            )
                          })}
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Fallback: flat materials grid */}
        {!hasPhases && (weapon.ascensionMaterials?.length ?? 0) > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t(UI.weapon_asc_mats)}</h2>
            <p className={styles.sectionSub}>{t(UI.weapon_total_asc)}</p>
            <div className={styles.matGrid}>
              {weapon.ascensionMaterials!.map((mat, i) => {
                const info = itemMap.get(mat.itemSlug)
                return (
                  <Link key={i} href={info ? `/items/${info.slug}` : '#'} className={styles.matChip}>
                    {info?.thumbnail ? (
                      <Image src={info.thumbnail} alt={info.name} width={36} height={36} className={styles.matImg} />
                    ) : (
                      <div className={styles.matImgPlaceholder}><GemIcon size={18} /></div>
                    )}
                    <div>
                      <p className={styles.matName}>{info?.name ?? mat.itemSlug}</p>
                      <p className={styles.matQty}>×{mat.amount}</p>
                    </div>
                  </Link>
                )
              })}
            </div>
          </section>
        )}

      </div>
    </div>
  )
}
