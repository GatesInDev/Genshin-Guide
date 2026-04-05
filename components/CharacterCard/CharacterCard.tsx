import Link from 'next/link'
import Image from 'next/image'
import styles from './CharacterCard.module.css'
import { StarIcon } from '@/components/Icons/Icons'
import type { ICharacter } from '@/lib/models/Character'

interface Props {
  character: Pick<ICharacter, 'slug' | 'name' | 'namePt' | 'element' | 'weaponType' | 'rarity' | 'thumbnail'>
  lang?: 'en' | 'pt'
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

const WEAPON_LABELS_PT: Record<string, string> = {
  Sword: 'Espada', Claymore: 'Claymore', Polearm: 'Lança',
  Bow: 'Arco', Catalyst: 'Catalisador',
}

export default function CharacterCard({ character, lang = 'pt' }: Props) {
  const { slug, name, namePt, element, weaponType, rarity, thumbnail } = character
  const displayName = lang === 'pt' && namePt ? namePt : name
  const elColor = ELEMENT_COLORS[element] ?? '#888'
  const weaponLabel = lang === 'pt' ? (WEAPON_LABELS_PT[weaponType] ?? weaponType) : weaponType
  const is5Star = rarity === 5

  return (
    <Link
      href={`/characters/${slug}`}
      id={`character-card-${slug}`}
      className={styles.card}
      aria-label={`${displayName} — ${element} ${weaponType}`}
    >
      {/* Rarity color indicator */}
      <div
        className={styles.rarityBar}
        style={{ background: is5Star ? 'var(--color-gold)' : '#8b7bc8' }}
      />

      {/* Image area */}
      <div className={styles.imageWrap}>
        {thumbnail ? (
          <Image
            src={thumbnail}
            alt={displayName}
            fill
            sizes="(max-width: 768px) 140px, 200px"
            className={styles.image}
          />
        ) : (
          <div
            className={styles.imagePlaceholder}
            style={{ background: `linear-gradient(135deg, ${elColor}18, ${elColor}30)` }}
          >
            {/* Element dot when no image */}
            <div className={styles.elDot} style={{ background: elColor }} />
          </div>
        )}

        {/* Element dot badge */}
        <div
          className={styles.elementDot}
          style={{ background: `${elColor}22`, border: `1.5px solid ${elColor}60` }}
          title={element}
        >
          <span style={{ color: elColor, fontSize: '0.55rem', fontWeight: 700, letterSpacing: '0.04em' }}>
            {element.slice(0, 3).toUpperCase()}
          </span>
        </div>
      </div>

      {/* Info */}
      <div className={styles.info}>
        <p className={styles.name}>{displayName}</p>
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
