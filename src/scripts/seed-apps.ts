import { connectDB } from '@/lib/db'
import App from '@/models/App'
import User from '@/models/User'
import Review from '@/models/Review'

const sampleApps = [
  {
    title: 'React Dashboard Pro',
    description: '現代化的 React 管理儀表板，包含豐富的組件和圖表功能',
    longDescription: `React Dashboard Pro 是一個功能完整的管理儀表板解決方案，專為現代 Web 應用程式設計。

主要特色：
- 響應式設計，支援所有設備
- 豐富的圖表和數據可視化組件
- 完整的用戶管理系統
- 深色/淺色主題切換
- 多語言支援
- TypeScript 完整支援

技術亮點：
- 使用最新的 React 18 和 Hooks
- 整合 Material-UI 和 Ant Design 組件
- 支援 Redux Toolkit 狀態管理
- 內建 React Query 數據獲取
- 完整的單元測試覆蓋

適用場景：
- 企業級管理系統
- 數據分析平台
- 電商後台管理
- SaaS 產品儀表板

這個項目經過精心設計和優化，可以大幅縮短您的開發時間，讓您專注於業務邏輯的實現。`,
    category: 'web-development',
    tags: ['react', 'dashboard', 'admin', 'typescript', 'material-ui'],
    techStack: {
      frontend: ['React 18', 'TypeScript', 'Material-UI', 'Redux Toolkit'],
      backend: ['Node.js', 'Express', 'JWT'],
      database: ['MongoDB', 'Redis'],
      deployment: ['Docker', 'AWS', 'Nginx']
    },
    media: {
      logo: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&h=400&fit=crop',
      screenshots: [
        'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=800&h=600&fit=crop'
      ],
      banner: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=1200&h=400&fit=crop'
    },
    pricing: {
      type: 'paid' as const,
      price: 99,
      currency: 'USD'
    },
    stats: {
      downloads: 1250,
      views: 5420,
      rating: 4.8,
      reviewCount: 23,
      favorites: 156
    },
    features: [
      '完整的用戶認證和授權系統',
      '響應式設計，支援所有設備',
      '豐富的圖表和數據可視化',
      '深色/淺色主題切換',
      '多語言國際化支援',
      '完整的 CRUD 操作示例',
      '實時通知系統',
      '文件上傳和管理',
      '搜索和篩選功能',
      '導出數據功能'
    ],
    requirements: {
      system: ['Node.js 16+', 'npm 8+', '現代瀏覽器支援'],
      dependencies: ['React 18', 'TypeScript 4.5+', 'Material-UI 5+']
    },
    status: 'published' as const,
    isAuctionable: true
  },
  {
    title: 'Vue.js E-commerce Template',
    description: '完整的 Vue.js 電商網站模板，包含購物車、支付和訂單管理',
    longDescription: `Vue.js E-commerce Template 是一個功能完整的電商網站解決方案，使用 Vue 3 和最新的生態系統構建。

核心功能：
- 產品展示和分類管理
- 購物車和結帳流程
- 用戶註冊和登入
- 訂單管理和追蹤
- 支付整合（Stripe, PayPal）
- 庫存管理
- 評價和評分系統

技術特色：
- Vue 3 Composition API
- Pinia 狀態管理
- Vue Router 4
- Vite 構建工具
- Tailwind CSS 樣式
- TypeScript 支援

商業功能：
- 多種支付方式
- 優惠券和折扣系統
- 會員等級管理
- 郵件通知
- SEO 優化
- 多語言支援

這個模板適合快速搭建電商網站，所有核心功能都已實現，您只需要根據業務需求進行定制。`,
    category: 'web-development',
    tags: ['vue', 'ecommerce', 'shopping', 'payment', 'tailwind'],
    techStack: {
      frontend: ['Vue 3', 'TypeScript', 'Tailwind CSS', 'Pinia'],
      backend: ['Node.js', 'Express', 'Stripe API'],
      database: ['PostgreSQL', 'Redis'],
      deployment: ['Vercel', 'Railway', 'Docker']
    },
    media: {
      logo: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=400&fit=crop',
      screenshots: [
        'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=800&h=600&fit=crop'
      ]
    },
    pricing: {
      type: 'paid' as const,
      price: 149,
      currency: 'USD'
    },
    stats: {
      downloads: 890,
      views: 3240,
      rating: 4.6,
      reviewCount: 18,
      favorites: 92
    },
    features: [
      '完整的電商功能',
      '多種支付方式整合',
      '響應式設計',
      '購物車和結帳流程',
      '用戶帳戶管理',
      '訂單追蹤系統',
      '產品搜索和篩選',
      '評價和評分',
      '優惠券系統',
      'SEO 友好'
    ],
    requirements: {
      system: ['Node.js 16+', 'npm 8+'],
      dependencies: ['Vue 3', 'Vite', 'Tailwind CSS']
    },
    status: 'published' as const,
    isAuctionable: false
  },
  {
    title: 'Next.js Blog Platform',
    description: '基於 Next.js 的現代化部落格平台，支援 MDX 和靜態生成',
    longDescription: `Next.js Blog Platform 是一個現代化的部落格解決方案，專為內容創作者和開發者設計。

主要功能：
- MDX 支援，可在文章中使用 React 組件
- 靜態生成，極快的載入速度
- 深色/淺色主題
- 全文搜索功能
- 標籤和分類管理
- RSS 訂閱
- 社交媒體分享
- 評論系統

技術優勢：
- Next.js 13 App Router
- TypeScript 完整支援
- Tailwind CSS 樣式系統
- MDX 內容管理
- 自動圖片優化
- SEO 優化

內容管理：
- 支援 Markdown 和 MDX
- 代碼高亮顯示
- 圖片自動優化
- 內容預覽功能
- 草稿管理
- 定時發布

這個平台非常適合技術部落格、文檔網站和個人網站，提供了出色的開發體驗和用戶體驗。`,
    category: 'web-development',
    tags: ['nextjs', 'blog', 'mdx', 'ssg', 'cms'],
    techStack: {
      frontend: ['Next.js 13', 'React', 'TypeScript', 'Tailwind CSS'],
      backend: ['Next.js API Routes', 'Prisma'],
      database: ['SQLite', 'PostgreSQL'],
      deployment: ['Vercel', 'Netlify']
    },
    media: {
      logo: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=400&h=400&fit=crop',
      screenshots: [
        'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1432888622747-4eb9a8efeb07?w=800&h=600&fit=crop'
      ]
    },
    pricing: {
      type: 'free' as const,
      currency: 'USD'
    },
    stats: {
      downloads: 2340,
      views: 8920,
      rating: 4.9,
      reviewCount: 45,
      favorites: 234
    },
    features: [
      'MDX 支援',
      '靜態生成',
      '全文搜索',
      '深色主題',
      'RSS 訂閱',
      'SEO 優化',
      '代碼高亮',
      '響應式設計',
      '社交分享',
      '評論系統'
    ],
    requirements: {
      system: ['Node.js 16+', 'npm 8+'],
      dependencies: ['Next.js 13+', 'React 18', 'TypeScript']
    },
    status: 'published' as const,
    isAuctionable: true
  }
]

async function seedApps() {
  try {
    await connectDB()
    console.log('Connected to database')

    // Create a test user first
    let testUser = await User.findOne({ email: 'test@example.com' })
    
    if (!testUser) {
      testUser = new User({
        email: 'test@example.com',
        username: 'testcreator',
        displayName: 'Test Creator',
        role: 'creator',
        profile: {
          bio: '專業的全端開發者，專注於現代 Web 技術',
          skills: ['React', 'Vue.js', 'Next.js', 'TypeScript', 'Node.js']
        },
        stats: {
          appsCreated: 3,
          totalDownloads: 4480,
          totalEarnings: 2980,
          rating: 4.8,
          reviewCount: 86
        }
      })
      await testUser.save()
      console.log('Created test user')
    }

    // Clear existing apps
    await App.deleteMany({})
    console.log('Cleared existing apps')

    // Create sample apps
    const createdApps = []
    for (const appData of sampleApps) {
      const app = new App({
        ...appData,
        creator: testUser._id
      })
      await app.save()
      createdApps.push(app)
      console.log(`Created app: ${app.title}`)
    }

    // Create some sample reviews
    const sampleReviews = [
      {
        app: createdApps[0]._id,
        user: testUser._id,
        rating: 5,
        title: '非常優秀的 Dashboard 模板',
        content: '這個 React Dashboard 真的很棒！代碼結構清晰，組件設計合理，文檔也很完整。用它開發了我們公司的管理系統，節省了大量時間。',
        pros: ['代碼質量高', '文檔完整', '組件豐富', '響應式設計'],
        cons: ['價格稍高'],
        helpful: 12
      },
      {
        app: createdApps[1]._id,
        user: testUser._id,
        rating: 4,
        title: '功能完整的電商模板',
        content: 'Vue.js 電商模板功能很全面，支付整合做得不錯。不過某些地方的 UI 設計還可以再優化一下。',
        pros: ['功能完整', '支付整合好', 'Vue 3 最新特性'],
        cons: ['UI 設計可以更現代', '文檔可以更詳細'],
        helpful: 8
      }
    ]

    for (const reviewData of sampleReviews) {
      const review = new Review(reviewData)
      await review.save()
      console.log(`Created review for app: ${reviewData.app}`)
    }

    console.log('Seed data created successfully!')
    process.exit(0)

  } catch (error) {
    console.error('Error seeding data:', error)
    process.exit(1)
  }
}

// Run the seed function
seedApps()