import type { Metadata } from 'next'
import Image from 'next/image'
import { connectDB } from '@/lib/db'
import Item from '@/lib/models/Item'
import styles from './items.module.css'

export const metadata: Metadata = {
  title: 'Itens (Materials) / Items',
  description: 'Lista completa de materiais e itens de Genshin Impact. Complete items and materials list for Genshin Impact.',
}

const RARITY_COLORS: Record<number, string> = {
  5: '#c8aa5a',
  4: '#b8a9f0',
  3: '#6fb7e0',
  2: '#77c472',
  1: '#aaa',
}

const ITEM_TYPES = ['ascension', 'local', 'common', 'talent', 'weapon']
const ITEM_LABELS_PT: Record<string, string> = {
  ascension: 'Material de Ascensão (Chefe)',
  local: 'Especialidade Local',
  common: 'Material Comum',
  talent: 'Material de Talento',
  weapon: 'Material de Arma',
}

async function getItems() {
  try {
    await connectDB()
    // It's important to sort by rarity then name
    return await Item.find({}).sort({ rarity: -1, name: 1 }).lean()
  } catch { return [] }
}

export default async function ItemsPage() {
  const items = await getItems()

  // Ensure items without explicit type fallback to 'common'
  const validItems = items.map(i => ({ ...i, type: i.type || 'common' }))

  const byType = ITEM_TYPES.reduce<Record<string, typeof validItems>>((acc, t) => {
    // Only capture types that are known, others will fall into 'common' if mapped above
    acc[t] = validItems.filter((i) => i.type === t)
    return acc
  }, {})

  // Collect items that don't match any known type
  const otherItems = validItems.filter(i => !ITEM_TYPES.includes(i.type))
  if (otherItems.length) {
    byType['other'] = otherItems
  }

  const formatMobName = (s: string) => s.split('-').map(x => x.charAt(0).toUpperCase() + x.slice(1)).join(' ')

  const renderSection = (type: string, titleHtml: React.ReactNode) => {
    const list = byType[type]
    if (!list || list.length === 0) return null
    return (
      <section key={type} className={styles.typeSection} aria-labelledby={`type-${type}`}>
        <h2 id={`type-${type}`} className={styles.typeTitle}>
          {titleHtml}
        </h2>
        <div className="divider-gold" style={{ margin: 'var(--space-3) 0 var(--space-6)' }} />

        <div className={styles.itemGrid}>
          {list.map((i) => (
            <div
              key={i.slug}
              id={`item-${i.slug}`}
              className={styles.itemCard + ' glass-card'}
              style={{ '--rarity-color': RARITY_COLORS[i.rarity ?? 3] ?? '#888' } as React.CSSProperties}
            >
              <div className={styles.itemRarityBar} />
              
              <div className={styles.itemTop}>
                {i.thumbnail ? (
                  <Image src={i.thumbnail} alt={i.name} width={56} height={56} className={styles.itemImg} />
                ) : (
                  <div className={styles.itemImgPlaceholder}>💎</div>
                )}
                <div className={styles.itemInfo}>
                  <p className={styles.itemName}>{i.namePt ?? i.name}</p>
                  {i.namePt && i.namePt !== i.name && (
                    <p className={styles.itemNameEn}>{i.name}</p>
                  )}
                  <div className={styles.itemStars}>
                    {i.rarity ? Array.from({ length: i.rarity }).map((_, idx) => (
                      <span key={idx} style={{ color: RARITY_COLORS[i.rarity as number] ?? '#888', fontSize: '0.7rem' }}>★</span>
                    )) : null}
                  </div>
                </div>
              </div>

              {(i.descriptionPt || i.description) && (
                <p className={styles.itemDescription}>{i.descriptionPt ?? i.description}</p>
              )}

              {(i.droppedBy && i.droppedBy.length > 0) && (
                <div className={styles.itemDrops}>
                  <p className={styles.itemDropsTitle}>Obtido de / Dropped By:</p>
                  <ul className={styles.itemDropsList}>
                    {i.droppedBy.map((drop, idx) => (
                      <li key={idx} className={styles.dropRow}>
                        <span className={styles.dropMob}>{formatMobName(drop.mobSlug)}</span>
                        <span className={styles.dropRate}>{drop.dropRate}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    )
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className="container">
          <span className={styles.eyebrow}>Genshin Impact</span>
          <h1 className={styles.title}>Itens / <span className="text-gold">Materials</span></h1>
          <p className={styles.subtitle}>
            Lista de materiais de ascensão, talentos e exploração.
            <br />
            List of ascension, talent and exploration materials.
          </p>
        </div>
      </div>

      <div className="container section">
        {ITEM_TYPES.map((type) => renderSection(type, <>{ITEM_LABELS_PT[type]} / <span className="text-gold" style={{ textTransform: 'capitalize' }}>{type}</span></>))}
        {renderSection('other', <>Outros / <span className="text-gold">Other</span></>)}

        {items.length === 0 && (
          <div style={{ textAlign: 'center', padding: 'var(--space-16)', color: 'var(--text-muted)' }}>
            <p>Nenhum item cadastrado ainda. / No items added yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}
