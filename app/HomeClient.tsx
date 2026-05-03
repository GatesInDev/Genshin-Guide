'use client'

import Link from 'next/link'
import Image from 'next/image'
import {
  CharacterIcon, WeaponIcon, ArtifactIcon, GemIcon,
  DomainIcon, SkullIcon, TierListIcon, CalendarIcon,
} from '@/components/Icons/Icons'
import { useLanguage } from '@/lib/LanguageContext'
import { UI } from '@/lib/uiStrings'
import styles from './home.module.css'

interface RecentChar {
  slug: string
  name: string
  element: string
  thumbnail?: string
  rarity: number
}

interface Props {
  recentChars: RecentChar[]
}

const ELEMENT_COLOR: Record<string, string> = {
  pyro: '#ef7a40', hydro: '#31a2f4', anemo: '#4ec99a',
  geo: '#c8a835', electro: '#a176d1', cryo: '#7cc9e5', dendro: '#79c41e',
}

const OTHER_ITEMS = [
  { href: '/weapons',   labelKey: 'nav_weapons'    as const, descKey: 'home_desc_weapons'    as const, Icon: WeaponIcon,    accent: '#4ec99a' },
  { href: '/artifacts', labelKey: 'nav_artifacts'  as const, descKey: 'home_desc_artifacts'  as const, Icon: ArtifactIcon,  accent: '#c8a85a' },
  { href: '/items',     labelKey: 'nav_items'       as const, descKey: 'home_desc_items'      as const, Icon: GemIcon,       accent: '#8b7bc8' },
  { href: '/domains',   labelKey: 'nav_domains'    as const, descKey: 'home_desc_domains'    as const, Icon: DomainIcon,    accent: '#ef7a40' },
  { href: '/mobs',      labelKey: 'nav_enemies'    as const, descKey: 'home_desc_enemies'    as const, Icon: SkullIcon,     accent: '#e05c5c' },
  { href: '/tier-list', labelKey: 'nav_tierlist'   as const, descKey: 'home_desc_tierlist'   as const, Icon: TierListIcon,  accent: '#c8a85a' },
  { href: '/calendar',  labelKey: 'nav_calendar'   as const, descKey: 'home_desc_calendar'   as const, Icon: CalendarIcon,  accent: '#5bbcde' },
]

const TITLE_JSX: Record<string, React.ReactNode> = {
  en: <>Your guide to <em>Teyvat</em></>,
  pt: <>Seu guia de <em>Teyvat</em></>,
  ja: <><em>テイワット</em>の完全ガイド</>,
  zh: <>提瓦特<em>完全指南</em></>,
}

export default function HomeClient({ recentChars }: Props) {
  const { t, lang } = useLanguage()

  return (
    <div className={styles.page}>

      {/* ── Hero ─────────────────────────────────────── */}
      <section className={styles.hero}>
        <div className={styles.heroBg} aria-hidden="true">
          <span className={styles.orb1} />
          <span className={styles.orb2} />
          <span className={styles.orb3} />
        </div>
        <div className="container">
          <div className={styles.heroInner}>
            <h1 className={styles.title}>
              {TITLE_JSX[lang] ?? TITLE_JSX.en}
            </h1>
            <p className={styles.subtitle}>{t(UI.home_subtitle)}</p>
          </div>
        </div>
      </section>

      {/* ── Nav grid ───────────────────────────────── */}
      <div className={styles.gridSection}>
        <div className="container">
        <div className={styles.grid}>

          {/* ── Featured: Characters ── */}
          <Link href="/characters" className={`${styles.card} ${styles.cardFeatured}`}
            style={{ '--card-accent': '#5b8dee' } as React.CSSProperties}>
            <div className={styles.featuredTop}>
              <div className={styles.featuredLeft}>
                <div className={styles.cardIcon}>
                  <CharacterIcon size={24} />
                </div>
                <div className={styles.cardBody}>
                  <span className={styles.cardTitle}>{t(UI.nav_characters)}</span>
                  <span className={styles.cardDesc}>{t(UI.home_desc_characters)}</span>
                </div>
              </div>
              <span className={styles.cardArrow}>{t(UI.home_explore)}</span>
            </div>

            {recentChars.length > 0 && (
              <div className={styles.charStrip}>
                {recentChars.map((ch) => (
                  <div
                    key={ch.slug}
                    className={styles.charThumb}
                    title={ch.name}
                    style={{
                      '--el-color': ELEMENT_COLOR[ch.element?.toLowerCase()] ?? '#c8a85a',
                    } as React.CSSProperties}
                  >
                    {ch.thumbnail ? (
                      <Image
                        src={ch.thumbnail}
                        alt={ch.name}
                        width={48}
                        height={48}
                        className={styles.charThumbImg}
                        unoptimized
                      />
                    ) : (
                      <CharacterIcon size={22} />
                    )}
                  </div>
                ))}
                <span className={styles.charStripLabel}>
                  {{ en: 'Recently added', pt: 'Adicionados recentemente', ja: '最近追加', zh: '最近新增' }[lang] ?? 'Recently added'}
                </span>
              </div>
            )}
          </Link>

          {/* ── Other sections ── */}
          {OTHER_ITEMS.map(({ href, labelKey, descKey, Icon, accent }) => (
            <Link
              key={href}
              href={href}
              className={styles.card}
              style={{ '--card-accent': accent } as React.CSSProperties}
            >
              <div className={styles.cardIcon}>
                <Icon size={20} />
              </div>
              <div className={styles.cardBody}>
                <span className={styles.cardTitle}>{t(UI[labelKey])}</span>
                <span className={styles.cardDesc}>{t(UI[descKey])}</span>
              </div>
              <span className={styles.cardArrow}>{t(UI.home_explore)}</span>
            </Link>
          ))}

        </div>
        </div>
      </div>
    </div>
  )
}
