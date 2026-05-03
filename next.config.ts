import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    unoptimized: true, // images are already WebP; skip Vercel's paid optimization
  },
}

export default nextConfig
