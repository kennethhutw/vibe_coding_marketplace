'use client';

import Head from 'next/head';
import { generateStructuredData } from '@/lib/seo';

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string[];
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'product';
  structuredData?: any;
  noIndex?: boolean;
  canonicalUrl?: string;
}

export function SEOHead({
  title,
  description,
  keywords = [],
  image,
  url,
  type = 'website',
  structuredData,
  noIndex = false,
  canonicalUrl,
}: SEOHeadProps) {
  const siteName = 'Vibe Coding Platform';
  const baseUrl = process.env.NEXTAUTH_URL || 'https://vibe-coding.com';
  
  const fullTitle = title ? `${title} | ${siteName}` : siteName;
  const fullUrl = url ? `${baseUrl}${url}` : baseUrl;
  const imageUrl = image ? (image.startsWith('http') ? image : `${baseUrl}${image}`) : `${baseUrl}/images/og-default.jpg`;
  const canonical = canonicalUrl || fullUrl;

  return (
    <Head>
      {/* Basic Meta Tags */}
      <title>{fullTitle}</title>
      {description && <meta name="description" content={description} />}
      {keywords.length > 0 && <meta name="keywords" content={keywords.join(', ')} />}
      
      {/* Robots */}
      <meta name="robots" content={noIndex ? 'noindex, nofollow' : 'index, follow'} />
      
      {/* Canonical URL */}
      <link rel="canonical" href={canonical} />
      
      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:locale" content="zh_TW" />
      
      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      {description && <meta name="twitter:description" content={description} />}
      <meta name="twitter:image" content={imageUrl} />
      <meta name="twitter:site" content="@VibeCoding" />
      <meta name="twitter:creator" content="@VibeCoding" />
      
      {/* Additional Meta Tags */}
      <meta name="application-name" content={siteName} />
      <meta name="apple-mobile-web-app-title" content={siteName} />
      <meta name="format-detection" content="telephone=no" />
      <meta name="mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      <meta name="theme-color" content="#2563eb" />
      <meta name="msapplication-TileColor" content="#2563eb" />
      
      {/* Structured Data */}
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: typeof structuredData === 'string' ? structuredData : JSON.stringify(structuredData)
          }}
        />
      )}
    </Head>
  );
}

// Preset SEO components for common pages
export function AppPageSEO({ app }: { app: any }) {
  const structuredData = generateStructuredData('SoftwareApplication', {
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
  });

  return (
    <SEOHead
      title={app.title}
      description={app.description}
      keywords={[app.category, ...(app.tags || []), '應用程式', '軟體']}
      image={app.media?.screenshots?.[0] || app.media?.logo}
      url={`/apps/${app._id}`}
      type="product"
      structuredData={structuredData}
    />
  );
}

export function CreatorPageSEO({ creator }: { creator: any }) {
  const structuredData = generateStructuredData('Person', {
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

  return (
    <SEOHead
      title={`${creator.displayName || creator.username} - 創作者`}
      description={creator.profile?.bio || `查看 ${creator.displayName || creator.username} 的作品集和應用程式`}
      keywords={['創作者', '開發者', ...(creator.profile?.skills || [])]}
      image={creator.avatar}
      url={`/creators/${creator._id}`}
      type="article"
      structuredData={structuredData}
    />
  );
}

export function AuctionPageSEO({ auction }: { auction: any }) {
  const structuredData = generateStructuredData('Product', {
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

  return (
    <SEOHead
      title={`${auction.title} - 拍賣`}
      description={auction.description}
      keywords={['拍賣', '競標', auction.app?.category, '應用程式']}
      image={auction.app?.media?.screenshots?.[0]}
      url={`/auctions/${auction._id}`}
      type="product"
      structuredData={structuredData}
    />
  );
}