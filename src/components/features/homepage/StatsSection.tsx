'use client';

import React, { useEffect, useState } from 'react';
import { TrendingUp, Users, Package, Award } from 'lucide-react';

interface PlatformStats {
  totalApps: number;
  totalUsers: number;
  totalDownloads: number;
  totalCreators: number;
  activeAuctions: number;
  successfulDeals: number;
  totalInvestment: number;
  communityProjects: number;
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  suffix?: string;
  prefix?: string;
  color: string;
  trend?: number;
}

function StatCard({ icon, label, value, suffix = '', prefix = '', color, trend }: StatCardProps) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const duration = 2000; // 2 seconds
    const steps = 60;
    const increment = value / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value]);

  const formatValue = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toLocaleString();
  };

  const colorClasses = {
    blue: 'text-blue-600 bg-blue-100',
    green: 'text-green-600 bg-green-100',
    purple: 'text-purple-600 bg-purple-100',
    orange: 'text-orange-600 bg-orange-100'
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-300">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colorClasses[color as keyof typeof colorClasses]}`}>
          {icon}
        </div>
        {trend && (
          <div className={`flex items-center text-sm ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
            <TrendingUp className={`w-4 h-4 mr-1 ${trend < 0 ? 'rotate-180' : ''}`} />
            <span>{Math.abs(trend)}%</span>
          </div>
        )}
      </div>
      
      <div className="space-y-1">
        <div className="text-2xl font-bold text-gray-900">
          {prefix}{formatValue(displayValue)}{suffix}
        </div>
        <div className="text-sm text-gray-600">{label}</div>
      </div>
    </div>
  );
}

export function StatsSection() {
  // In a real app, this would come from an API
  const [stats] = useState<PlatformStats>({
    totalApps: 2847,
    totalUsers: 15632,
    totalDownloads: 89234,
    totalCreators: 1247,
    activeAuctions: 23,
    successfulDeals: 156,
    totalInvestment: 2340000,
    communityProjects: 89
  });

  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            平台數據一覽
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            見證我們不斷成長的開發者生態系統
          </p>
        </div>

        {/* Main Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <StatCard
            icon={<Package className="h-6 w-6" />}
            label="應用程式總數"
            value={stats.totalApps}
            color="blue"
            trend={12}
          />
          
          <StatCard
            icon={<Users className="h-6 w-6" />}
            label="註冊用戶"
            value={stats.totalUsers}
            color="green"
            trend={8}
          />
          
          <StatCard
            icon={<TrendingUp className="h-6 w-6" />}
            label="總下載次數"
            value={stats.totalDownloads}
            color="purple"
            trend={15}
          />
          
          <StatCard
            icon={<Award className="h-6 w-6" />}
            label="活躍創作者"
            value={stats.totalCreators}
            color="orange"
            trend={6}
          />
        </div>

        {/* Secondary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">
              {stats.activeAuctions}
            </div>
            <div className="text-sm text-gray-600">進行中拍賣</div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">
              {stats.successfulDeals}
            </div>
            <div className="text-sm text-gray-600">成功交易</div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">
              ${(stats.totalInvestment / 1000000).toFixed(1)}M
            </div>
            <div className="text-sm text-gray-600">總投資金額</div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 text-center">
            <div className="text-3xl font-bold text-orange-600 mb-2">
              {stats.communityProjects}
            </div>
            <div className="text-sm text-gray-600">社群專案</div>
          </div>
        </div>

        {/* Achievement Highlights */}
        <div className="mt-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold mb-2">平台成就</h3>
            <p className="text-blue-100">我們為開發者社群創造的價值</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold mb-2">98%</div>
              <div className="text-blue-100">用戶滿意度</div>
            </div>
            
            <div>
              <div className="text-4xl font-bold mb-2">24/7</div>
              <div className="text-blue-100">技術支援</div>
            </div>
            
            <div>
              <div className="text-4xl font-bold mb-2">50+</div>
              <div className="text-blue-100">支援程式語言</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}