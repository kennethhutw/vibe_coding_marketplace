import { Metadata } from 'next';
import { MainLayout } from '@/components/layout/MainLayout';
import { 
  Search, 
  Book, 
  MessageCircle, 
  Users, 
  Zap,
  ArrowRight,
  HelpCircle,
  FileText,
  Video,
  Download
} from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: '幫助中心 - Vibe Coding Platform',
  description: '獲取 Vibe Coding Platform 的使用指南、常見問題解答和技術支援',
};

export default function HelpPage() {
  const categories = [
    {
      icon: <Book className="w-8 h-8 text-blue-600" />,
      title: '入門指南',
      description: '了解如何開始使用平台',
      articles: [
        '創建您的第一個帳戶',
        '平台功能概覽',
        '設定個人資料',
        '安全設置指南'
      ]
    },
    {
      icon: <Zap className="w-8 h-8 text-green-600" />,
      title: '創作者指南',
      description: '學習如何發布和管理應用程式',
      articles: [
        '成為創作者',
        '發布應用程式',
        '設定拍賣',
        '管理收入'
      ]
    },
    {
      icon: <Users className="w-8 h-8 text-purple-600" />,
      title: '用戶指南',
      description: '探索平台功能和服務',
      articles: [
        '瀏覽應用程式',
        '參與拍賣',
        '投資項目',
        '使用許願池'
      ]
    },
    {
      icon: <MessageCircle className="w-8 h-8 text-orange-600" />,
      title: '技術支援',
      description: '解決技術問題和故障排除',
      articles: [
        '常見技術問題',
        '帳戶問題',
        '支付問題',
        '聯繫技術支援'
      ]
    }
  ];

  const popularArticles = [
    {
      title: '如何發布我的第一個應用程式？',
      category: '創作者指南',
      readTime: '5 分鐘',
      views: '2.3k'
    },
    {
      title: '拍賣系統如何運作？',
      category: '用戶指南',
      readTime: '3 分鐘',
      views: '1.8k'
    },
    {
      title: '如何設定安全的支付方式？',
      category: '技術支援',
      readTime: '4 分鐘',
      views: '1.5k'
    },
    {
      title: '創作者收入如何計算？',
      category: '創作者指南',
      readTime: '6 分鐘',
      views: '1.2k'
    }
  ];

  const quickActions = [
    {
      icon: <FileText className="w-6 h-6" />,
      title: '查看文檔',
      description: '完整的 API 和使用文檔',
      link: '/docs'
    },
    {
      icon: <Video className="w-6 h-6" />,
      title: '觀看教學',
      description: '視頻教學和演示',
      link: '/tutorials'
    },
    {
      icon: <Download className="w-6 h-6" />,
      title: '下載資源',
      description: '工具和資源下載',
      link: '/resources'
    },
    {
      icon: <MessageCircle className="w-6 h-6" />,
      title: '聯繫支援',
      description: '獲得即時幫助',
      link: '/contact'
    }
  ];

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">幫助中心</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            歡迎來到 Vibe Coding Platform 幫助中心。在這裡您可以找到使用指南、常見問題解答和技術支援。
          </p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="搜尋幫助文章..."
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
              />
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {quickActions.map((action, index) => (
            <Link
              key={index}
              href={action.link}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow group"
            >
              <div className="flex items-center space-x-3 mb-3">
                <div className="text-blue-600 group-hover:text-blue-700">
                  {action.icon}
                </div>
                <h3 className="font-semibold text-gray-900">{action.title}</h3>
              </div>
              <p className="text-sm text-gray-600">{action.description}</p>
            </Link>
          ))}
        </div>

        {/* Help Categories */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">瀏覽幫助類別</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {categories.map((category, index) => (
              <div key={index} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-center space-x-4 mb-4">
                  {category.icon}
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">{category.title}</h3>
                    <p className="text-gray-600">{category.description}</p>
                  </div>
                </div>
                <ul className="space-y-2">
                  {category.articles.map((article, articleIndex) => (
                    <li key={articleIndex}>
                      <Link
                        href={`/help/articles/${article.toLowerCase().replace(/\s+/g, '-')}`}
                        className="flex items-center justify-between text-gray-700 hover:text-blue-600 transition-colors group"
                      >
                        <span className="text-sm">{article}</span>
                        <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <Link
                    href={`/help/category/${category.title.toLowerCase().replace(/\s+/g, '-')}`}
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    查看所有文章 →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Popular Articles */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">熱門文章</h2>
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            {popularArticles.map((article, index) => (
              <div key={index} className={`p-6 ${index !== popularArticles.length - 1 ? 'border-b border-gray-100' : ''}`}>
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <Link
                      href={`/help/articles/${article.title.toLowerCase().replace(/[？?]/g, '').replace(/\s+/g, '-')}`}
                      className="text-lg font-medium text-gray-900 hover:text-blue-600 transition-colors"
                    >
                      {article.title}
                    </Link>
                    <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                      <span className="bg-gray-100 px-2 py-1 rounded">{article.category}</span>
                      <span>{article.readTime}</span>
                      <span>{article.views} 次瀏覽</span>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-400" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">常見問題</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-start space-x-3">
                <HelpCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">如何重設密碼？</h3>
                  <p className="text-gray-600 text-sm">
                    在登入頁面點擊「忘記密碼」，輸入您的電子郵件地址，我們會發送重設連結給您。
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-start space-x-3">
                <HelpCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">支援哪些支付方式？</h3>
                  <p className="text-gray-600 text-sm">
                    我們支援信用卡、PayPal 和銀行轉帳。所有支付都通過安全的第三方處理商處理。
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-start space-x-3">
                <HelpCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">如何刪除我的帳戶？</h3>
                  <p className="text-gray-600 text-sm">
                    前往帳戶設定，在「隱私」部分找到「刪除帳戶」選項，或聯繫客服協助處理。
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-start space-x-3">
                <HelpCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">創作者如何獲得收入？</h3>
                  <p className="text-gray-600 text-sm">
                    創作者可以通過應用程式銷售、拍賣、投資贊助等方式獲得收入，平台會收取一定手續費。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Support */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">還是找不到答案？</h2>
          <p className="text-gray-600 mb-6">
            我們的支援團隊隨時準備為您提供幫助。請不要猶豫與我們聯繫。
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
            >
              <MessageCircle className="w-5 h-5 mr-2" />
              聯繫支援
            </Link>
            <Link
              href="/community"
              className="inline-flex items-center justify-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors"
            >
              <Users className="w-5 h-5 mr-2" />
              社群討論
            </Link>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}