import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AnalyticsDashboard } from '@/components/features/analytics/AnalyticsDashboard';

export const metadata: Metadata = {
  title: '數據分析 - Vibe Coding Platform',
  description: '查看平台的詳細數據分析和統計資訊',
};

export default async function AnalyticsPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect('/login');
  }

  // 只有管理員和創作者可以訪問分析頁面
  if (session.user.role !== 'admin' && session.user.role !== 'creator') {
    redirect('/');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnalyticsDashboard 
          userRole={session.user.role as 'admin' | 'creator'}
          userId={session.user.id}
        />
      </div>
    </div>
  );
}