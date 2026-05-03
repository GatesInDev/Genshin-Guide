import { Skeleton } from '@/components/Skeleton/Skeleton'
import styles from './loading.module.css'

export default function Loading() {
  return (
    <div className={styles.page}>
      {/* Hero */}
      <div className={styles.hero}>
        <div className="container">
          <Skeleton height={12} width={80} borderRadius="4px" />
          <Skeleton height={48} borderRadius="8px" style={{ width: '35%', marginTop: 16 }} />
          <Skeleton height={16} borderRadius="4px" style={{ width: '22%', marginTop: 10 }} />
          <div className={styles.heroMeta}>
            <Skeleton height={28} width={90} borderRadius="20px" />
            <Skeleton height={28} width={90} borderRadius="20px" />
            <Skeleton height={28} width={90} borderRadius="20px" />
          </div>
        </div>
      </div>

      {/* Tab bar placeholder */}
      <div className={styles.tabBarPlaceholder}>
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} height={34} width={80} borderRadius="20px" />
        ))}
      </div>

      {/* Content area */}
      <div className="container">
        <div className={styles.section}>
          <Skeleton height={24} width={160} borderRadius="6px" style={{ marginBottom: 16 }} />
          <div className={styles.buildGrid}>
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className={styles.buildCard}>
                <Skeleton height={20} borderRadius="4px" style={{ width: '60%', marginBottom: 12 }} />
                <Skeleton height={14} borderRadius="4px" style={{ width: '100%', marginBottom: 6 }} />
                <Skeleton height={14} borderRadius="4px" style={{ width: '85%', marginBottom: 6 }} />
                <Skeleton height={14} borderRadius="4px" style={{ width: '90%' }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
