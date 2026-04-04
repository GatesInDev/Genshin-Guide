import type { Metadata } from 'next'
import Image from 'next/image'
import { connectDB } from '@/lib/db'
import Artifact from '@/lib/models/Artifact'
import styles from './artifacts.module.css'

export const metadata: Metadata = {
  title: 'Artefatos / Artifacts',
  description: 'Lista completa de sets de artefatos de Genshin Impact com bônus de 2 e 4 peças.',
}

async function getArtifacts() {
  try {
    await connectDB()
    return await Artifact.find({}).sort({ name: 1 }).lean()
  } catch { return [] }
}

export default async function ArtifactsPage() {
  const artifacts = await getArtifacts()

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className="container">
          <span className={styles.eyebrow}>Genshin Impact</span>
          <h1 className={styles.title}>Artefatos / <span className="text-gold">Artifacts</span></h1>
          <p className={styles.subtitle}>
            Todos os sets de artefatos com bônus de 2 e 4 peças.
            <br />
            All artifact sets with 2-piece and 4-piece bonuses.
          </p>
        </div>
      </div>

      <div className="container section">
        {artifacts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 'var(--space-16)', color: 'var(--text-muted)' }}>
            <p>Nenhum artefato cadastrado ainda. / No artifacts added yet.</p>
          </div>
        ) : (
          <div className={styles.grid}>
            {artifacts.map((a) => (
              <div key={a.slug} id={`artifact-${a.slug}`} className={styles.card + ' glass-card'}>
                <div className={styles.cardTop}>
                  {a.thumbnail ? (
                    <Image src={a.thumbnail} alt={a.name} width={72} height={72} className={styles.img} />
                  ) : (
                    <div className={styles.imgPlaceholder}>💎</div>
                  )}
                  <div>
                    <h2 className={styles.name}>{a.namePt ?? a.name}</h2>
                    {a.namePt && a.namePt !== a.name && <p className={styles.nameEn}>{a.name}</p>}
                    {a.domain && <p className={styles.domain}>{a.domain}</p>}
                  </div>
                </div>

                <div className={styles.bonuses}>
                  {(a.set2BonusPt ?? a.set2Bonus) && (
                    <div className={styles.bonus}>
                      <span className={styles.bonusLabel}>2 peças / 2-Piece</span>
                      <p className={styles.bonusText}>{a.set2BonusPt ?? a.set2Bonus}</p>
                    </div>
                  )}
                  {(a.set4BonusPt ?? a.set4Bonus) && (
                    <div className={styles.bonus}>
                      <span className={styles.bonusLabel}>4 peças / 4-Piece</span>
                      <p className={styles.bonusText}>{a.set4BonusPt ?? a.set4Bonus}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
