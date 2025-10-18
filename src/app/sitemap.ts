import { MetadataRoute } from 'next';
import { connectDB } from '@/lib/db';
import App from '@/models/App';
import User from '@/models/User';
import Auction from '@/models/Auction';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXTAUTH_URL || 'https://vibe-coding.com';
  
  try {
    await connectDB();

    // Static pages
    const staticPages = [
      {
        url: baseUrl,
        lastModified: new Date(),
        changeFrequency: 'daily' as const,
        priority: 1,
      },
      {
        url: `${baseUrl}/apps`,
        lastModified: new Date(),
        changeFrequency: 'hourly' as const,
        priority: 0.9,
      },
      {
        url: `${baseUrl}/auctions`,
        lastModified: new Date(),
        changeFrequency: 'hourly' as const,
        priority: 0.9,
      },
      {
        url: `${baseUrl}/creators`,
        lastModified: new Date(),
        changeFrequency: 'daily' as const,
        priority: 0.8,
      },
      {
        url: `${baseUrl}/invest`,
        lastModified: new Date(),
        changeFrequency: 'daily' as const,
        priority: 0.7,
      },
      {
        url: `${baseUrl}/wishlist`,
        lastModified: new Date(),
        changeFrequency: 'daily' as const,
        priority: 0.7,
      },
    ];

    // Dynamic pages - Apps
    const apps = await App.find({ status: 'published' })
      .select('_id updatedAt')
      .sort({ updatedAt: -1 })
      .limit(1000)
      .lean();

    const appPages = apps.map((app) => ({
      url: `${baseUrl}/apps/${app._id}`,
      lastModified: new Date(app.updatedAt),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));

    // Dynamic pages - Creators
    const creators = await User.find({ role: { $in: ['creator', 'admin'] } })
      .select('_id updatedAt')
      .sort({ updatedAt: -1 })
      .limit(500)
      .lean();

    const creatorPages = creators.map((creator) => ({
      url: `${baseUrl}/creators/${creator._id}`,
      lastModified: new Date(creator.updatedAt),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }));

    // Dynamic pages - Active Auctions
    const auctions = await Auction.find({ status: 'active' })
      .select('_id updatedAt')
      .sort({ updatedAt: -1 })
      .limit(200)
      .lean();

    const auctionPages = auctions.map((auction) => ({
      url: `${baseUrl}/auctions/${auction._id}`,
      lastModified: new Date(auction.updatedAt),
      changeFrequency: 'hourly' as const,
      priority: 0.7,
    }));

    return [
      ...staticPages,
      ...appPages,
      ...creatorPages,
      ...auctionPages,
    ];
  } catch (error) {
    console.error('Error generating sitemap:', error);
    
    // Return basic sitemap if database connection fails
    return [
      {
        url: baseUrl,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 1,
      },
      {
        url: `${baseUrl}/apps`,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 0.9,
      },
      {
        url: `${baseUrl}/auctions`,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 0.9,
      },
    ];
  }
}