import type { MetadataRoute } from 'next'

const BASE = process.env.NEXTAUTH_URL ?? 'https://teyvat-archive.vercel.app'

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
