import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://monitor.raytech.cloud'

  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/status/',
          '/privacy',
          '/terms',
          '/refund',
          '/contact',
        ],
        disallow: [
          '/app',
          '/app/',
          '/monitors',
          '/monitors/',
          '/incidents',
          '/incidents/',
          '/settings',
          '/settings/',
          '/status-pages',
          '/status-pages/',
          '/api/',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
