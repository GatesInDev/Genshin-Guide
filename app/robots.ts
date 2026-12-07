import type { MetadataRoute } from 'next'

export const dynamic = 'force-static'

const BASE = process.env.NEXTAUTH_URL ?? 'https://teyvat.vitoraltmann.dev'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/'],
      },
    ],
    sitemap: `${BASE}/sitemap.xml`,
  }
}

