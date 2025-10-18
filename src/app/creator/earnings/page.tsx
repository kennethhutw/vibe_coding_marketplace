'use client';

import React from 'react';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import { MainLayout } from '@/components/layout/MainLayout';
import { DollarSign, TrendingUp, Calendar, Download } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const CreatorEarnings = () => {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!session?.user) {
    redirect('/signin');
  }

  if (session.user.role !== 'creator' && session.user.role !== 'admin') {
    redirect('/dashboard');
  }

  // Mock data - 在實際應用中這些數據會從 API 獲取
  const earnings = {
    total: 15420,
    thisMonth: 2340,
    lastMonth: 1890,
    growth: 23.8
  };

  const monthlyData = [
    { month: '2024-01', earnings: 1200 },
    { month: '2024-02', earnings: 1890 },
    { month: '2024-03', earnings: 2340 },
    { month: '2024-04', earnings: 2100 },
    { month: '2024-05', earnings: 2890 },
    { month: '2024-06', earnings: 3200 }
  ];

  const transactions = [
    {
      id: '1',
      app: 'Task Manager Pro',
      amount: 29.99,
      type: 'sale',
      date: '2024-03-15',
      status: 'completed'
    },
    {
      id: '2',
      app: 'API Testing Tool',
      amount: 19.99,
      type: 'sale',
      date: '2024-03-14',
      status: 'completed'
    },
    {
      id: '3',
      app: 'Task Manager Pro',
      amount: 29.99,
      type: 'sale',
      date: '2024-03-13',
      status: 'pending'
    }
  ];

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">收入報告</h1>
              <p className="text-gray-600 mt-2">追蹤您的收入和銷售表現</p>
            </div>
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              匯出報告
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">總收入</p>
                <p className="text-2xl font-bold text-gray-900">${earnings.total.toLocaleString()}</p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">本月收入</p>
                <p className="text-2xl font-bold text-gray-900">${earnings.thisMonth.toLocaleString()}</p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">上月收入</p>
                <p className="text-2xl font-bold text-gray-900">${earnings.lastMonth.toLocaleString()}</p>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Calendar className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">成長率</p>
                <p className="text-2xl font-bold text-green-600">+{earnings.growth}%</p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Monthly Chart */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">月收入趨勢</h2>
            <div className="space-y-4">
              {monthlyData.map((data) => (
                <div key={data.month} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">
                    {new Date(data.month).toLocaleDateString('zh-TW', { year: 'numeric', month: 'long' })}
                  </span>
                  <div className="flex items-center space-x-2">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${(data.earnings / 3500) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-gray-900 w-16 text-right">
                      ${data.earnings}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">最近交易</h2>
            <div className="space-y-4">
              {transactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{transaction.app}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(transaction.date).toLocaleDateString('zh-TW')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">${transaction.amount}</p>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      transaction.status === 'completed' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {transaction.status === 'completed' ? '已完成' : '處理中'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Payout Info */}
        <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">提款資訊</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-2">可提款金額</p>
              <p className="text-xl font-bold text-green-600">${(earnings.thisMonth * 0.85).toFixed(2)}</p>
              <p className="text-xs text-gray-500 mt-1">扣除 15% 平台費用</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 mb-2">下次提款日期</p>
              <p className="text-lg font-medium text-gray-900">2024年4月1日</p>
              <p className="text-xs text-gray-500 mt-1">每月1日自動提款</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 mb-2">提款方式</p>
              <p className="text-lg font-medium text-gray-900">銀行轉帳</p>
              <Button variant="outline" size="sm" className="mt-2">
                更改提款方式
              </Button>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default CreatorEarnings;