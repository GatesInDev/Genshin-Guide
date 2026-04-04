import Link from 'next/link'
import Image from 'next/image'
import styles from './CharacterCard.module.css'
import type { ICharacter } from '@/lib/models/Character'

interface Props {
  character: Pick<ICharacter, 'slug' | 'name' | 'namePt' | 'element' | 'weaponType' | 'rarity' | 'thumbnail'>
  lang?: 'en' | 'pt'
}

const ELEMENT_COLORS: Record<string, string> = {
  Pyro: '#ef7a40',
  Hydro: '#31a2f4',
  Anemo: '#5ec49a',
  Geo: '#c8a835',
  Electro: '#a176d1',
  Cryo: '#7cc9e5',
  Dendro: '#7abf2e',
}

const ELEMENT_LABELS: Record<string, { en: string; pt: string }> = {
  Pyro:    { en: 'Pyro',    pt: 'Pyro' },
  Hydro:   { en: 'Hydro',   pt: 'Hydro' },
  Anemo:   { en: 'Anemo',   pt: 'Anemo' },
  Geo:     { en: 'Geo',     pt: 'Geo' },
  Electro: { en: 'Electro', pt: 'Electro' },
  Cryo:    { en: 'Cryo',    pt: 'Cryo' },
  Dendro:  { en: 'Dendro',  pt: 'Dendro' },
}

export default function CharacterCard({ character, lang = 'pt' }: Props) {
  const { slug, name, namePt, element, weaponType, rarity, thumbnail } = character
  const displayName = lang === 'pt' && namePt ? namePt : name
  const elColor = ELEMENT_COLORS[element] ?? '#888'
  const starChar = '★'

  return (
    <Link
      href={`/characters/${slug}`}
      id={`character-card-${slug}`}
      className={styles.card}
      aria-label={`${displayName} — ${element} ${weaponType}`}
    >
      {/* Rarity top border */}
      <div className={`${styles.rarityBorder} ${rarity === 4 ? styles.rarity4 : ''}`} />

      {/* Character image */}
      <div className={styles.imageWrap}>
        {thumbnail ? (
          <Image
            src={thumbnail}
            alt={displayName}
            fill
            sizes="(max-width: 768px) 150px, 220px"
            className={styles.image}
          />
        ) : (
          <div
            className={styles.image}
            style={{ background: `linear-gradient(135deg, ${elColor}22, ${elColor}44)` }}
          />
        )}

        {/* Element badge */}
        <div
          className={styles.elementBadge}
          style={{ background: `${elColor}33`, border: `1px solid ${elColor}66` }}
          title={ELEMENT_LABELS[element]?.[lang] ?? element}
          aria-label={`Elemento: ${element}`}
        >
          <span style={{ color: elColor, fontWeight: 800, fontSize: '0.6rem', letterSpacing: '0.05em' }}>
            {element.substring(0, 2).toUpperCase()}
          </span>
        </div>

        {/* Hover overlay */}
        <div className={styles.overlay} aria-hidden="true">
          <span className={styles.overlayText}>
            {lang === 'pt' ? 'Ver Mais' : 'View More'}
          </span>
        </div>
      </div>

      {/* Info bar */}
      <div className={styles.info}>
        <p className={styles.name}>{displayName}</p>
        <div className={styles.meta}>
          <span className={styles.weaponType}>{weaponType}</span>
          <span className={styles.stars} aria-label={`${rarity} estrelas`}>
            {Array.from({ length: rarity }).map((_, i) => (
              <span key={i} className={`${styles.star} ${rarity === 4 ? styles.star4 : ''}`}>
                {starChar}
              </span>
            ))}
          </span>
        </div>
      </div>
    </Link>
  )
}
