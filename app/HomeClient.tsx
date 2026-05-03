'use client'

import Link from 'next/link'
import {
  CharacterIcon, WeaponIcon, ArtifactIcon, GemIcon,
  DomainIcon, SkullIcon, TierListIcon, CalendarIcon,
} from '@/components/Icons/Icons'
import { useLanguage } from '@/lib/LanguageContext'
import { UI } from '@/lib/uiStrings'
import styles from './home.module.css'

const NAV_ITEMS = [
  { href: '/characters', labelKey: 'nav_characters' as const, descKey: 'home_desc_characters' as const, Icon: CharacterIcon, accent: '#5b8dee' },
  { href: '/weapons',    labelKey: 'nav_weapons'    as const, descKey: 'home_desc_weapons'    as const, Icon: WeaponIcon,    accent: '#4ec99a' },
  { href: '/artifacts',  labelKey: 'nav_artifacts'  as const, descKey: 'home_desc_artifacts'  as const, Icon: ArtifactIcon,  accent: '#c8a85a' },
  { href: '/items',      labelKey: 'nav_items'      as const, descKey: 'home_desc_items'      as const, Icon: GemIcon,       accent: '#8b7bc8' },
  { href: '/domains',    labelKey: 'nav_domains'    as const, descKey: 'home_desc_domains'    as const, Icon: DomainIcon,    accent: '#ef7a40' },
  { href: '/mobs',       labelKey: 'nav_enemies'    as const, descKey: 'home_desc_enemies'    as const, Icon: SkullIcon,     accent: '#e05c5c' },
  { href: '/tier-list',  labelKey: 'nav_tierlist'   as const, descKey: 'home_desc_tierlist'   as const, Icon: TierListIcon,  accent: '#c8a85a' },
  { href: '/calendar',   labelKey: 'nav_calendar'   as const, descKey: 'home_desc_calendar'   as const, Icon: CalendarIcon,  accent: '#5bbcde' },
]

export default function HomeClient() {
  const { t } = useLanguage()

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div className="container">
          <span className={styles.eyebrow}>Teyvat Archive</span>
          <h1 className={styles.title}>
            {t({ en: 'What are you looking for?', pt: 'O que você está procurando?', ja: '何をお探しですか？', zh: '你在找什么？' })}
          </h1>
          <p className={styles.subtitle}>{t(UI.home_subtitle)}</p>
        </div>
      </div>

      <div className="container">
        <div className={styles.grid}>
          {NAV_ITEMS.map(({ href, labelKey, descKey, Icon, accent }) => (
            <Link
              key={href}
              href={href}
              className={styles.card}
              style={{ '--card-accent': accent } as React.CSSProperties}
            >
              <div className={styles.cardIcon}>
                <Icon size={22} />
              </div>
              <div className={styles.cardBody}>
                <span className={styles.cardTitle}>{t(UI[labelKey])}</span>
                <span className={styles.cardDesc}>{t(UI[descKey])}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
