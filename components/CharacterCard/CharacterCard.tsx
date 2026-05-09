'use client'

import Link from 'next/link'
import Image from 'next/image'
import styles from './CharacterCard.module.css'
import { StarIcon, ElementIcon } from '@/components/Icons/Icons'
import { useLanguage } from '@/lib/LanguageContext'
import type { ICharacter } from '@/lib/models/Character'

interface Props {
  character: Pick<ICharacter, 'slug' | 'name' | 'element' | 'weaponType' | 'rarity' | 'thumbnail'>
}

const ELEMENT_COLORS: Record<string, string> = {
  Pyro:    '#ef7a40',
  Hydro:   '#31a2f4',
  Anemo:   '#4ec99a',
  Geo:     '#c8a835',
  Electro: '#a176d1',
  Cryo:    '#7cc9e5',
  Dendro:  '#79c41e',
}

const WEAPON_LABELS: Record<string, { pt: string; en: string }> = {
  Sword:    { pt: 'Espada',       en: 'Sword'     },
  Claymore: { pt: 'Claymore',     en: 'Claymore'  },
  Polearm:  { pt: 'Lança',        en: 'Polearm'   },
  Bow:      { pt: 'Arco',         en: 'Bow'       },
  Catalyst: { pt: 'Catalisador',  en: 'Catalyst'  },
}

export default function CharacterCard({ character }: Props) {
  const { slug, name, element, weaponType, rarity, thumbnail } = character
  const { t } = useLanguage()
  const elColor = ELEMENT_COLORS[element] ?? '#888'
  const wl = WEAPON_LABELS[weaponType]
  const weaponLabel = wl ? t(wl.pt, wl.en) : weaponType
  const is5Star = rarity === 5

  return (
    <Link
      href={`/characters/${slug}`}
      id={`character-card-${slug}`}
      className={styles.card}
      style={{ '--el': elColor, '--rarity-color': is5Star ? 'var(--color-gold)' : '#8b7bc8' } as React.CSSProperties}
      aria-label={`${name} — ${element} ${weaponType}`}
    >

      <div className={styles.imageWrap}>
        {thumbnail ? (
          <Image
            src={thumbnail}
            alt={name}
            fill
            sizes="(max-width: 768px) 140px, 200px"
            className={styles.image}
            onLoad={(e) => (e.currentTarget as HTMLImageElement).classList.add(styles.imageLoaded)}
          />
        ) : (
          <div
            className={styles.imagePlaceholder}
            style={{ background: `linear-gradient(135deg, ${elColor}18, ${elColor}30)` }}
          >
            <div className={styles.elDot} style={{ background: elColor }} />
          </div>
        )}

        <div
          className={styles.elementDot}
          style={{ background: `${elColor}28`, border: `1.5px solid ${elColor}70` }}
          title={element}
        >
          <ElementIcon element={element} size={13} style={{ color: elColor }} />
        </div>
      </div>

      <div className={styles.info}>
        <p className={styles.name}>{name}</p>
        <div className={styles.meta}>
          <span className={styles.weaponType}>{weaponLabel}</span>
          <span className={styles.stars} style={{ color: is5Star ? 'var(--color-gold)' : '#8b7bc8' }}>
            {Array.from({ length: rarity }).map((_, i) => (
              <StarIcon key={i} size={9} />
            ))}
          </span>
        </div>
      </div>
    </Link>
  )
}
