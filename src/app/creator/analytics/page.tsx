import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AnalyticsDashboard } from '@/components/features/analytics/AnalyticsDashboard';

export default async function CreatorAnalyticsPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user || session.user.role !== 'creator') {
    redirect('/login');
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <AnalyticsDashboard userRole="creator" userId={session.user.id} />
    </div>
  );
}