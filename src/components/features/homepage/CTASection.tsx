'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { ArrowRight, Sparkles, Rocket, Users } from 'lucide-react';

export function CTASection() {
  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        {/* Main CTA */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12 text-center text-white mb-16">
          <div className="max-w-3xl mx-auto">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <Sparkles className="h-8 w-8" />
              </div>
            </div>
            
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              準備好加入我們了嗎？
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              立即註冊，開始探索無限可能的編程世界
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                variant="secondary"
                asChild
                className="bg-white text-blue-600 hover:bg-gray-100"
              >
                <Link href="/signup" className="group">
                  免費註冊
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                asChild
                className="border-white text-white hover:bg-white/10"
              >
                <Link href="/apps">
                  瀏覽應用程式
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Role-based CTAs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* For Developers/Creators */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-8 border border-green-200">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                <Rocket className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">開發者 & 創作者</h3>
                <p className="text-green-700">展示您的作品，獲得收益</p>
              </div>
            </div>
            
            <ul className="space-y-3 mb-6 text-gray-700">
              <li className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                上傳並展示您的應用程式
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                參與拍賣系統獲得更好價格
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                建立個人品牌和作品集
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                獲得投資和贊助機會
              </li>
            </ul>
            
            <Button variant="outline" asChild className="w-full border-green-300 text-green-700 hover:bg-green-50">
              <Link href="/creator/register">
                成為創作者
              </Link>
            </Button>
          </div>

          {/* For Users/Buyers */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-200">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">用戶 & 買家</h3>
                <p className="text-blue-700">發現優質應用程式</p>
              </div>
            </div>
            
            <ul className="space-y-3 mb-6 text-gray-700">
              <li className="flex items-center">
                <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                瀏覽數千個優質應用程式
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                參與拍賣獲得獨特專案
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                投資支持喜愛的項目
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                發布需求讓創作者為您開發
              </li>
            </ul>
            
            <Button variant="outline" asChild className="w-full border-blue-300 text-blue-700 hover:bg-blue-50">
              <Link href="/signup">
                立即註冊
              </Link>
            </Button>
          </div>
        </div>

        {/* Newsletter Signup */}
        <div className="mt-16 bg-gray-50 rounded-2xl p-8 text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">
            訂閱我們的電子報
          </h3>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            獲取最新的應用程式推薦、拍賣資訊和平台更新
          </p>
          
          <div className="max-w-md mx-auto flex gap-3">
            <input
              type="email"
              placeholder="輸入您的電子郵件"
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <Button>
              訂閱
            </Button>
          </div>
          
          <p className="text-xs text-gray-500 mt-3">
            我們尊重您的隱私，絕不會濫用您的電子郵件
          </p>
        </div>
      </div>
    </section>
  );
}