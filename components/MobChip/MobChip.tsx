import Link from 'next/link'
import Image from 'next/image'
import { SkullIcon } from '@/components/Icons/Icons'
import styles from './MobChip.module.css'

interface Props {
  slug: string
  name: string
  thumbnail?: string
  type?: string
  dropRate?: string
}

const TYPE_COLOR: Record<string, string> = {
  boss:   'var(--mob-boss)',
  weekly: 'var(--mob-weekly)',
  elite:  'var(--mob-elite)',
}

export default function MobChip({ slug, name, thumbnail, type, dropRate }: Props) {
  return (
    <Link href={`/mobs/${slug}`} className={styles.chip} style={{ '--mob-accent': TYPE_COLOR[type ?? ''] ?? 'var(--color-border-hover)' } as React.CSSProperties}>
      {thumbnail ? (
        <Image src={thumbnail} alt={name} width={20} height={20} className={styles.img} />
      ) : (
        <span className={styles.fallback}><SkullIcon size={16} /></span>
      )}
      <span className={styles.name}>{name}</span>
      {dropRate && <span className={styles.rate}>{dropRate}</span>}
    </Link>
  )
}
