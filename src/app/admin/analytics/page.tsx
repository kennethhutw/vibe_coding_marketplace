import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AnalyticsDashboard } from '@/components/features/analytics/AnalyticsDashboard';
import { AnalyticsTest } from '@/components/features/analytics/AnalyticsTest';

export default async function AdminAnalyticsPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user || session.user.role !== 'admin') {
    redirect('/login');
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <AnalyticsTest />
      <AnalyticsDashboard userRole="admin" />
    </div>
  );
}