'use client';

import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/Button';
import { 
  Rocket, 
  TrendingUp, 
  Users, 
  DollarSign,
  Clock,
  Star,
  ArrowRight,
  Filter,
  Search
} from 'lucide-react';

interface LaunchpadProject {
  id: string;
  name: string;
  description: string;
  category: string;
  logo: string;
  targetAmount: number;
  raisedAmount: number;
  tokenPrice: number;
  startDate: string;
  endDate: string;
  status: 'upcoming' | 'live' | 'ended' | 'success';
  participants: number;
  rating: number;
}

export default function LaunchpadPage() {
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Mock data - 在實際應用中這些數據會從 API 獲取
  const projects: LaunchpadProject[] = [
    {
      id: '1',
      name: 'CodeFlow IDE',
      description: '下一代雲端整合開發環境，支援多語言協作開發',
      category: '開發工具',
      logo: '🚀',
      targetAmount: 500000,
      raisedAmount: 350000,
      tokenPrice: 0.1,
      startDate: '2024-03-20',
      endDate: '2024-04-20',
      status: 'live',
      participants: 1247,
      rating: 4.8
    },
    {
      id: '2',
      name: 'AI Code Assistant',
      description: '基於 GPT-4 的智能程式碼助手，提升開發效率',
      category: 'AI 工具',
      logo: '🤖',
      targetAmount: 1000000,
      raisedAmount: 0,
      tokenPrice: 0.25,
      startDate: '2024-04-01',
      endDate: '2024-05-01',
      status: 'upcoming',
      participants: 0,
      rating: 0
    },
    {
      id: '3',
      name: 'BlockChain DevKit',
      description: '區塊鏈開發工具包，簡化智能合約開發流程',
      category: '區塊鏈',
      logo: '⛓️',
      targetAmount: 750000,
      raisedAmount: 750000,
      tokenPrice: 0.15,
      startDate: '2024-02-01',
      endDate: '2024-03-01',
      status: 'success',
      participants: 2156,
      rating: 4.9
    }
  ];

  const stats = {
    totalProjects: 24,
    totalRaised: 12500000,
    totalInvestors: 8934,
    successRate: 87
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming':
        return 'bg-blue-100 text-blue-800';
      case 'live':
        return 'bg-green-100 text-green-800';
      case 'ended':
        return 'bg-gray-100 text-gray-800';
      case 'success':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'upcoming':
        return '即將開始';
      case 'live':
        return '進行中';
      case 'ended':
        return '已結束';
      case 'success':
        return '成功完成';
      default:
        return '未知';
    }
  };

  const filteredProjects = projects.filter(project => {
    const matchesFilter = filter === 'all' || project.status === filter;
    const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         project.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Rocket className="w-8 h-8 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900">Vibe Launchpad</h1>
          </div>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            發現和投資下一代編程工具和應用程式。支持創新項目，獲得早期投資機會。
          </p>
          
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="text-2xl font-bold text-gray-900">{stats.totalProjects}</div>
              <div className="text-sm text-gray-600">總項目數</div>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="text-2xl font-bold text-gray-900">${(stats.totalRaised / 1000000).toFixed(1)}M</div>
              <div className="text-sm text-gray-600">總融資額</div>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="text-2xl font-bold text-gray-900">{stats.totalInvestors.toLocaleString()}</div>
              <div className="text-sm text-gray-600">投資者數</div>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="text-2xl font-bold text-gray-900">{stats.successRate}%</div>
              <div className="text-sm text-gray-600">成功率</div>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === 'all' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              全部項目
            </button>
            <button
              onClick={() => setFilter('live')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === 'live' 
                  ? 'bg-green-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              進行中
            </button>
            <button
              onClick={() => setFilter('upcoming')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === 'upcoming' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              即將開始
            </button>
            <button
              onClick={() => setFilter('success')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === 'success' 
                  ? 'bg-purple-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              已完成
            </button>
          </div>

          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="搜尋項目..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <Button variant="outline" size="sm">
              <Filter className="w-4 h-4 mr-2" />
              篩選
            </Button>
          </div>
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {filteredProjects.map((project) => (
            <div key={project.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="text-3xl">{project.logo}</div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{project.name}</h3>
                    <p className="text-sm text-gray-600">{project.category}</p>
                  </div>
                </div>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
                  {getStatusText(project.status)}
                </span>
              </div>

              <p className="text-gray-700 text-sm mb-4 line-clamp-2">
                {project.description}
              </p>

              {project.status === 'live' && (
                <div className="mb-4">
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>融資進度</span>
                    <span>{((project.raisedAmount / project.targetAmount) * 100).toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${(project.raisedAmount / project.targetAmount) * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                <div>
                  <div className="text-gray-600">目標金額</div>
                  <div className="font-medium">${project.targetAmount.toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-gray-600">代幣價格</div>
                  <div className="font-medium">${project.tokenPrice}</div>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                <div className="flex items-center space-x-1">
                  <Users className="w-4 h-4" />
                  <span>{project.participants} 參與者</span>
                </div>
                {project.rating > 0 && (
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span>{project.rating}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  <Clock className="w-4 h-4 inline mr-1" />
                  {project.status === 'upcoming' ? '開始' : '結束'}：
                  {new Date(project.status === 'upcoming' ? project.startDate : project.endDate).toLocaleDateString('zh-TW')}
                </div>
                <Button size="sm" className="flex items-center space-x-1">
                  <span>查看詳情</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Call to Action */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">想要發布您的項目？</h2>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            加入 Vibe Launchpad，獲得資金支持、技術指導和市場推廣，讓您的創新想法成為現實。
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button className="flex items-center space-x-2">
              <Rocket className="w-5 h-5" />
              <span>申請發布項目</span>
            </Button>
            <Button variant="outline" className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5" />
              <span>了解更多</span>
            </Button>
          </div>
        </div>

        {/* How it Works */}
        <div className="mt-16">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">運作流程</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📝</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">1. 項目申請</h3>
              <p className="text-gray-600">
                提交項目資料，包括技術文檔、團隊介紹和融資計劃
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🔍</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">2. 審核評估</h3>
              <p className="text-gray-600">
                專業團隊進行技術審核、商業評估和合規檢查
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🚀</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">3. 公開融資</h3>
              <p className="text-gray-600">
                項目上線 Launchpad，開始公開融資和社區建設
              </p>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}