import { SkeletonHero, SkeletonGrid } from '@/components/Skeleton/Skeleton'

export default function Loading() {
  return (
    <div style={{ minHeight: '100vh' }}>
      <SkeletonHero />
      <div className="container section">
        <SkeletonGrid count={16} />
      </div>
    </div>
  )
}
