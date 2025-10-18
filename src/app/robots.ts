import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXTAUTH_URL || 'https://vibe-coding.com';
  
  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/apps',
          '/apps/*',
          '/auctions',
          '/auctions/*',
          '/creators',
          '/creators/*',
          '/invest',
          '/wishlist',
        ],
        disallow: [
          '/api/',
          '/admin/',
          '/dashboard/',
          '/(auth)/',
          '/test-*',
          '/_next/',
          '/private/',
          '*.json',
        ],
      },
      {
        userAgent: 'Googlebot',
        allow: [
          '/',
          '/apps',
          '/apps/*',
          '/auctions',
          '/auctions/*',
          '/creators',
          '/creators/*',
          '/invest',
          '/wishlist',
        ],
        disallow: [
          '/api/',
          '/admin/',
          '/dashboard/',
          '/(auth)/',
          '/test-*',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}