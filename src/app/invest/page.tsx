import { Metadata } from 'next';
import { InvestmentOpportunities } from '@/components/features/investments/InvestmentOpportunities';
import { MainLayout } from '@/components/layout/MainLayout';

export const metadata: Metadata = {
  title: 'Investment Opportunities - Vibe Coding Platform',
  description: 'Discover and invest in promising coding projects and applications',
};

export default function InvestPage() {
  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Investment Opportunities
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Support innovative coding projects and help bring great ideas to life. 
            Discover promising applications seeking funding and become part of their success story.
          </p>
        </div>

        {/* Investment Opportunities Component */}
        <InvestmentOpportunities />
      </div>
    </MainLayout>
  );
}