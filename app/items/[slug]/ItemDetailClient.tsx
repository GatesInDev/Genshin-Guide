'use client'

import type React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useLanguage } from '@/lib/LanguageContext'
import { UI } from '@/lib/uiStrings'
import type { LangMap } from '@/lib/uiStrings'
import { GemIcon, FlaskIcon, HammerIcon, BoxIcon, SparkleIcon, MoraIcon, ArrowRightIcon } from '@/components/Icons/Icons'
import ItemChip, { type ItemData } from '@/components/ItemChip/ItemChip'
import styles from './item.module.css'

const RARITY_COLORS: Record<number, string> = {
  5: '#c8aa5a', 4: '#b8a9f0', 3: '#6fb7e0', 2: '#77c472', 1: '#aaa',
}

const MOB_TYPE_LABEL: Record<string, LangMap> = {
  boss:   UI.mob_boss,
  weekly: UI.mob_weekly,
  elite:  UI.mob_elite,
  common: UI.mob_common,
  other:  UI.mob_other,
}

const STATION_LABELS: Record<string, LangMap> = {
  crafting_bench:         UI.craft_bench,
  forge:                  UI.craft_forge,
  strongbox:              UI.craft_strongbox,
  parametric_transformer: UI.craft_transformer,
}


const STATION_ICON_COMPONENTS: Record<string, React.ComponentType<{ size?: number }>> = {
  crafting_bench:         FlaskIcon,
  forge:                  HammerIcon,
  strongbox:              BoxIcon,
  parametric_transformer: SparkleIcon,
}

function formatMinutes(min: number) {
  if (min < 60) return `${min}min`
  const h = Math.floor(min / 60)
  const m = min % 60
  return m ? `${h}h ${m}min` : `${h}h`
}

interface Props {
  item: any
  mobs: any[]
  domains: any[]
  craftItems: any[]
}

export default function ItemDetailClient({ item, mobs, domains, craftItems }: Props) {
  const { lang, t } = useLanguage()

  function localize(en?: string, pt?: string, ja?: string, zh?: string): string | undefined {
    if (lang === 'pt') return pt ?? en
    if (lang === 'ja') return ja ?? en
    if (lang === 'zh') return zh ?? en
    return en
  }

  const rarityColor = RARITY_COLORS[item.rarity ?? 3] ?? '#888'
  const mobMap    = Object.fromEntries(mobs.map((m: any) => [m.slug, m]))
  const domainMap = Object.fromEntries(domains.map((d: any) => [d.slug, d]))
  const itemMap   = Object.fromEntries(craftItems.map((i: any) => [i.slug, i]))

  const hasObtain = (item.droppedBy?.length > 0) || domains.length > 0
  const hasCraft  = item.craftRecipes?.length > 0

  return (
    <div className={styles.page}>
      <div className={styles.header} style={{ '--rarity-color': rarityColor } as React.CSSProperties}>
        <div className="container">
          <Link href="/items" className={styles.back}>
            <ArrowRightIcon size={14} style={{ transform: 'rotate(180deg)' }} />
            {t(UI.item_back)}
          </Link>

          <div className={styles.hero}>
            {item.thumbnail ? (
              <Image src={item.thumbnail} alt={item.name} width={96} height={96} className={styles.thumbnail} />
            ) : (
              <div className={styles.thumbnailPlaceholder}><GemIcon size={36} /></div>
            )}
            <div className={styles.heroInfo}>
              <span className={styles.eyebrow}>{item.type?.replace('_', ' ').toUpperCase()}</span>
              <h1 className={styles.name}>{localize(item.name, item.namePt, item.nameJa, item.nameZh)}</h1>
              {item.rarity && (
                <div className={styles.stars}>
                  {Array.from({ length: item.rarity }).map((_, i) => (
                    <span key={i} style={{ color: rarityColor }}>★</span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container section" style={{ paddingTop: 'var(--space-6)' }}>

        {item.description && (
          <section className={styles.section}>
            <p className={`${styles.description} selectable`}>
              {localize(item.description, item.descriptionPt, item.descriptionJa, item.descriptionZh)}
            </p>
          </section>
        )}

        {hasObtain && (
          <section className={styles.section}>
            {item.droppedBy?.length > 0 && (
              <div className={styles.obtainGroup}>
                <h3 className={styles.obtainLabel}>{t(UI.item_dropped_by)}</h3>
                <div className={styles.chipGrid}>
                  {item.droppedBy.map((drop: any, i: number) => {
                    const mob = mobMap[drop.mobSlug]
                    const typeLabelMap = mob ? (MOB_TYPE_LABEL[mob.type] ?? null) : null
                    return (
                      <div key={i} className={styles.mobChipWrap}>
                        <Link href={`/mobs/${drop.mobSlug}`} className={styles.chip}>
                          {mob?.thumbnail && (
                            <Image src={mob.thumbnail} alt={mob.name} width={24} height={24} className={styles.chipThumb} />
                          )}
                          <div>
                            <span className={styles.chipName}>
                              {mob
                                ? localize(mob.name, mob.namePt, mob.nameJa, mob.nameZh)
                                : drop.mobSlug.split('-').map((w: string) => w[0].toUpperCase() + w.slice(1)).join(' ')}
                            </span>
                            {drop.dropRate && <span className={styles.chipRate}>{drop.dropRate}</span>}
                          </div>
                        </Link>

                        {mob && (
                          <div className={styles.mobTooltip}>
                            <div className={styles.tooltipMeta}>
                              {typeLabelMap && (
                                <span className={`${styles.tooltipType} ${(styles as any)[`mobType_${mob.type}`] ?? ''}`}>
                                  {t(typeLabelMap)}
                                </span>
                              )}
                              {mob.region && <span className={styles.tooltipRegion}>{mob.region}</span>}
                            </div>
                            {mob.description && (
                              <p className={styles.tooltipDesc}>
                                {(() => {
                                  const d = localize(mob.description, mob.descriptionPt, mob.descriptionJa, mob.descriptionZh) ?? mob.description
                                  return d.length > 110 ? d.slice(0, 110) + '…' : d
                                })()}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {domains.length > 0 && (
              <div className={styles.obtainGroup}>
                <h3 className={styles.obtainLabel}>{t(UI.item_domains)}</h3>
                <div className={styles.domainChips}>
                  {domains.map((domain: any) => (
                    <Link key={domain.slug} href={`/domains/${domain.slug}`} className={styles.domainChip}>
                      {domain.thumbnail && (
                        <Image src={domain.thumbnail} alt={domain.name} width={32} height={32} className={styles.chipThumb} />
                      )}
                      <div>
                        <span className={styles.chipName}>{domain.name}</span>
                        {domain.region && <span className={styles.chipRegion}>{domain.region}</span>}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {hasCraft && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t(UI.item_crafting)}</h2>
            <div className="divider-gold" style={{ margin: 'var(--space-3) 0 var(--space-5)' }} />

            <div className={styles.recipeGrid}>
              {item.craftRecipes.map((recipe: any, ri: number) => (
                <div key={ri} className={styles.recipeCard}>
                  <div className={styles.recipeHeader}>
                    <span className={styles.stationIcon}>
                      {(() => { const IC = STATION_ICON_COMPONENTS[recipe.station] ?? HammerIcon; return <IC size={16} /> })()}
                    </span>
                    <span className={styles.stationName}>
                      {STATION_LABELS[recipe.station] ? t(STATION_LABELS[recipe.station]) : recipe.station}
                    </span>
                    {(recipe.outputQuantity ?? 1) > 1 && (
                      <span className={styles.outputBadge}>×{recipe.outputQuantity}</span>
                    )}
                  </div>

                  {recipe.inputs?.length > 0 && (
                    <div>
                      <p className={styles.inputsLabel}>{t(UI.item_ingredients)}</p>
                      <div className={styles.inputChips}>
                        {recipe.inputs.map((inp: any, ii: number) => {
                          const ingItem = itemMap[inp.itemSlug]
                          const itemData: ItemData | undefined = ingItem ? {
                            kind:           'item',
                            slug:           ingItem.slug,
                            name:           ingItem.name,
                            namePt:         ingItem.namePt,
                            nameJa:         ingItem.nameJa,
                            nameZh:         ingItem.nameZh,
                            rarity:         ingItem.rarity,
                            thumbnail:      ingItem.thumbnail,
                            description:    ingItem.description,
                            descriptionPt:  ingItem.descriptionPt,
                            descriptionJa:  ingItem.descriptionJa,
                            descriptionZh:  ingItem.descriptionZh,
                          } : undefined
                          return (
                            <ItemChip
                              key={ii}
                              index={ii}
                              name={ingItem?.name ?? inp.itemSlug}
                              qty={String(inp.quantity)}
                              item={itemData}
                            />
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {(recipe.moraCost > 0 || recipe.craftingTime > 0) && (
                    <div className={styles.recipeMeta}>
                      {recipe.moraCost > 0 && (
                        <Link
                          href="/items/mora"
                          className={styles.moraLink}
                          title={lang === 'pt' ? 'Ver item Mora' : 'View Mora item'}
                        >
                          <MoraIcon size={14} />
                          {recipe.moraCost.toLocaleString()} Mora
                        </Link>
                      )}
                      {recipe.craftingTime > 0 && (
                        <span className={styles.metaTag}>{formatMinutes(recipe.craftingTime)}</span>
                      )}
                    </div>
                  )}

                  {recipe.notes && (
                    <p className={styles.recipeNotes}>{recipe.notes}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
  )
}
