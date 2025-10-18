import { Metadata } from 'next';

export interface SEOConfig {
  title: string;
  description: string;
  keywords?: string[];
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'product';
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
  tags?: string[];
}

export function generateMetadata(config: SEOConfig): Metadata {
  const {
    title,
    description,
    keywords = [],
    image,
    url,
    type = 'website',
    author,
    publishedTime,
    modifiedTime,
    section,
    tags = []
  } = config;

  const siteName = 'Vibe Coding Platform';
  const fullTitle = title.includes(siteName) ? title : `${title} | ${siteName}`;
  const baseUrl = process.env.NEXTAUTH_URL || 'https://vibe-coding.com';
  const fullUrl = url ? `${baseUrl}${url}` : baseUrl;
  const imageUrl = image ? (image.startsWith('http') ? image : `${baseUrl}${image}`) : `${baseUrl}/images/og-default.jpg`;

  return {
    title: fullTitle,
    description,
    keywords: keywords.join(', '),
    authors: author ? [{ name: author }] : [{ name: siteName }],
    creator: author || siteName,
    publisher: siteName,
    robots: 'index, follow',
    alternates: {
      canonical: fullUrl,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: fullUrl,
      siteName,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      locale: 'zh_TW',
      type: type as any,
      ...(publishedTime && { publishedTime }),
      ...(modifiedTime && { modifiedTime }),
      ...(section && { section }),
      ...(tags.length > 0 && { tags }),
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [imageUrl],
      creator: '@VibeCoding',
      site: '@VibeCoding',
    },
    other: {
      'application-name': siteName,
      'apple-mobile-web-app-title': siteName,
      'apple-mobile-web-app-capable': 'yes',
      'apple-mobile-web-app-status-bar-style': 'default',
      'format-detection': 'telephone=no',
      'mobile-web-app-capable': 'yes',
      'msapplication-config': '/browserconfig.xml',
      'msapplication-TileColor': '#2563eb',
      'msapplication-tap-highlight': 'no',
      'theme-color': '#2563eb',
    },
  };
}

export function generateStructuredData(type: string, data: any) {
  const baseStructuredData = {
    '@context': 'https://schema.org',
    '@type': type,
    ...data,
  };

  return JSON.stringify(baseStructuredData);
}

export function generateAppStructuredData(app: any) {
  return generateStructuredData('SoftwareApplication', {
    name: app.title,
    description: app.description,
    applicationCategory: app.category,
    operatingSystem: 'Web',
    offers: {
      '@type': 'Offer',
      price: app.pricing?.price || '0',
      priceCurrency: app.pricing?.currency || 'USD',
      availability: 'https://schema.org/InStock',
    },
    aggregateRating: app.stats?.rating ? {
      '@type': 'AggregateRating',
      ratingValue: app.stats.rating,
      reviewCount: app.stats.reviewCount || 0,
      bestRating: 5,
      worstRating: 1,
    } : undefined,
    author: {
      '@type': 'Person',
      name: app.creator?.displayName || app.creator?.username,
    },
    datePublished: app.createdAt,
    dateModified: app.updatedAt,
    downloadUrl: `/apps/${app._id}`,
    screenshot: app.media?.screenshots?.[0],
    softwareVersion: '1.0',
  });
}

export function generateCreatorStructuredData(creator: any) {
  return generateStructuredData('Person', {
    name: creator.displayName || creator.username,
    description: creator.profile?.bio,
    url: `/creators/${creator._id}`,
    image: creator.avatar,
    sameAs: [
      creator.profile?.socialLinks?.github && `https://github.com/${creator.profile.socialLinks.github}`,
      creator.profile?.socialLinks?.twitter && `https://twitter.com/${creator.profile.socialLinks.twitter}`,
      creator.profile?.socialLinks?.linkedin && creator.profile.socialLinks.linkedin,
    ].filter(Boolean),
    jobTitle: 'Software Developer',
    worksFor: {
      '@type': 'Organization',
      name: 'Vibe Coding Platform',
    },
    knowsAbout: creator.profile?.skills || [],
  });
}

export function generateAuctionStructuredData(auction: any) {
  return generateStructuredData('Product', {
    name: auction.title,
    description: auction.description,
    image: auction.app?.media?.screenshots?.[0],
    offers: {
      '@type': 'Offer',
      price: auction.currentBid,
      priceCurrency: 'USD',
      availability: auction.status === 'active' ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      validThrough: auction.endTime,
      seller: {
        '@type': 'Person',
        name: auction.creator?.displayName || auction.creator?.username,
      },
    },
    brand: {
      '@type': 'Brand',
      name: 'Vibe Coding Platform',
    },
    category: auction.app?.category,
  });
}

export const defaultSEOConfig: SEOConfig = {
  title: 'Vibe Coding Platform - 現代化的編程生態系統',
  description: '發現、購買、投資和支持優質的編程應用程式。連接創作者與用戶，打造充滿活力的開發者社群。',
  keywords: ['應用程式', '拍賣', '創作者', '投資', '贊助', '編程', '開發者', '軟體'],
  type: 'website',
};