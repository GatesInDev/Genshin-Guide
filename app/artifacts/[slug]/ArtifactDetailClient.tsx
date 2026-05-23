'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useLanguage } from '@/lib/LanguageContext'
import { UI } from '@/lib/uiStrings'
import { ArrowRightIcon, ArtifactIcon } from '@/components/Icons/Icons'
import CharSkillChip from '@/components/CharSkillChip/CharSkillChip'
import { RichText } from '@/lib/richText'
import styles from './artifact.module.css'

interface ArtifactData {
  slug: string; name: string; namePt?: string; nameJa?: string; nameZh?: string
  thumbnail?: string; domain?: string
  set2Bonus?: string; set2BonusPt?: string; set2BonusJa?: string; set2BonusZh?: string
  set4Bonus?: string; set4BonusPt?: string; set4BonusJa?: string; set4BonusZh?: string
}
type TalentPreview = { type: string; name: string; icon?: string; videoUrl?: string }
interface UserData { slug: string; name: string; namePt?: string; nameJa?: string; nameZh?: string; thumbnail?: string; element?: string; rarity?: number; weaponType?: string; tier?: string; talents?: TalentPreview[] }
interface DomainData { slug: string; name: string; thumbnail?: string; region?: string }

interface Props {
  artifact: ArtifactData
  users: UserData[]
  domains: DomainData[]
}

export default function ArtifactDetailClient({ artifact, users, domains }: Props) {
  const { lang, t } = useLanguage()

  function localize(en?: string, pt?: string, ja?: string, zh?: string): string | undefined {
    if (lang === 'pt') return pt ?? en
    if (lang === 'ja') return ja ?? en
    if (lang === 'zh') return zh ?? en
    return en
  }

  return (
    <div className={styles.page}>

      {/* ── HERO ── */}
      <section className={styles.hero}>
        <div className={styles.heroBg} aria-hidden="true" />
        <div className={`${styles.heroInner} container`}>
          <Link href="/artifacts" className={styles.back}>
            <ArrowRightIcon size={14} style={{ transform: 'rotate(180deg)' }} />
            {t(UI.artifact_back)}
          </Link>

          <div className={styles.heroContent}>
            <div className={styles.iconWrap}>
              {artifact.thumbnail ? (
                <Image src={artifact.thumbnail} alt={artifact.name} fill sizes="120px" className={styles.icon} />
              ) : (
                <div className={styles.iconPlaceholder}><ArtifactIcon size={32} /></div>
              )}
              <div className={styles.goldBar} />
            </div>

            <div className={styles.heroInfo}>
              <div className={styles.topRow}>
                <span className={styles.rarityBadge}>★★★★★ · Set</span>
              </div>
              <h1 className={styles.name}>{localize(artifact.name, artifact.namePt, artifact.nameJa, artifact.nameZh)}</h1>
              {artifact.domain && (
                <p className={styles.domainTag}>{artifact.domain}</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── BONUSES ── */}
      <div className="container" style={{ paddingTop: 'var(--space-10)', paddingBottom: 'var(--space-4)' }}>
        <div className={styles.bonusGrid}>
          {artifact.set2Bonus && (
            <div className={`${styles.bonusCard} selectable`}>
              <span className={styles.bonusLabel}>{t(UI.artifact_2pc)}</span>
              <p className={styles.bonusText}><RichText text={localize(artifact.set2Bonus, artifact.set2BonusPt, artifact.set2BonusJa, artifact.set2BonusZh)} /></p>
            </div>
          )}
          {artifact.set4Bonus && (
            <div className={`${styles.bonusCard} selectable`}>
              <span className={styles.bonusLabel}>{t(UI.artifact_4pc)}</span>
              <p className={styles.bonusText}><RichText text={localize(artifact.set4Bonus, artifact.set4BonusPt, artifact.set4BonusJa, artifact.set4BonusZh)} /></p>
            </div>
          )}
        </div>
      </div>

      {/* ── SOURCE DOMAINS ── */}
      {domains.length > 0 && (
        <div className="container" style={{ paddingTop: 'var(--space-6)', paddingBottom: 'var(--space-4)' }}>
          <h2 className={styles.sectionTitle}>{t(UI.artifact_found_in)}</h2>
          <p className={styles.sectionSub}>{t(UI.artifact_domain_sub)}</p>
          <div className={styles.domainChips}>
            {domains.map((d) => (
              <Link key={d.slug} href={`/domains/${d.slug}`} className={styles.domainChip}>
                {d.thumbnail && (
                  <Image src={d.thumbnail} alt={d.name} width={32} height={32} className={styles.domainThumb} />
                )}
                <div>
                  <span className={styles.domainChipName}>{d.name}</span>
                  {d.region && <span className={styles.domainChipRegion}>{d.region}</span>}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* ── RECOMMENDED CHARACTERS ── */}
      {users.length > 0 && (
        <div className="container" style={{ paddingTop: 'var(--space-6)', paddingBottom: 'var(--space-16)' }}>
          <h2 className={styles.sectionTitle}>{t(UI.artifact_rec_for)}</h2>
          <p className={styles.sectionSub}>{t(UI.artifact_rec_sub)}</p>
          <div className={styles.charGrid}>
            {users.map((ch) => (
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
        </div>
      )}
    </div>
  )
}
