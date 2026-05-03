'use client'
import styles from './Skeleton.module.css'

interface SkeletonProps {
  width?: string | number
  height?: string | number
  borderRadius?: string
  className?: string
  style?: React.CSSProperties
}

import React from 'react'

export function Skeleton({ width, height, borderRadius, className, style }: SkeletonProps) {
  return (
    <div
      className={`${styles.skeleton} ${className ?? ''}`}
      style={{ width, height, borderRadius, ...style }}
    />
  )
}

export function SkeletonCard() {
  return (
    <div className={styles.card}>
      <div className={styles.cardTop}>
        <Skeleton width={56} height={56} borderRadius="6px" />
        <div className={styles.cardInfo}>
          <Skeleton height={16} borderRadius="4px" style={{ width: '70%' }} />
          <Skeleton height={12} borderRadius="4px" style={{ width: '45%', marginTop: 6 }} />
        </div>
      </div>
      <Skeleton height={12} borderRadius="4px" style={{ width: '100%', marginTop: 8 }} />
      <Skeleton height={12} borderRadius="4px" style={{ width: '80%', marginTop: 4 }} />
    </div>
  )
}

export function SkeletonHero() {
  return (
    <div className={styles.hero}>
      <Skeleton height={12} width={80} borderRadius="4px" />
      <Skeleton height={36} borderRadius="6px" style={{ width: '40%', marginTop: 12 }} />
      <Skeleton height={16} borderRadius="4px" style={{ width: '30%', marginTop: 8 }} />
    </div>
  )
}

export function SkeletonGrid({ count = 12 }: { count?: number }) {
  return (
    <div className={styles.grid}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  )
}
