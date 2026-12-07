import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  ...(process.env.PAGES_EXPORT && {
    output: 'export',
    serverExternalPackages: ['genshin-db'],
    trailingSlash: true,
    basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
    experimental: { cpus: 2 },
  }),
  images: {
    unoptimized: true, // images are already WebP; skip Vercel's paid optimization
  },
}

export default nextConfig

