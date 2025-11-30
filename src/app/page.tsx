'use client';

import { useTranslations } from 'next-intl';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { MobileNavigation } from '@/components/layout/MobileNavigation';
import { HeroSection } from '@/components/features/homepage/HeroSection';
import { HomepageRankings } from '@/components/features/rankings/HomepageRankings';
import { FeaturesSection } from '@/components/features/homepage/FeaturesSection';
import { StatsSection } from '@/components/features/homepage/StatsSection';
import { CTASection } from '@/components/features/homepage/CTASection';
import { PerformanceMonitor } from '@/components/common/PerformanceMonitor';

export default function Home() {
  const t = useTranslations();

  return (
    <>
      {/* Performance Monitoring */}
      {/*       <PerformanceMonitor /> */}

      <div className="min-h-screen bg-white">
        {/* Header with Navigation */}
        <Header showSearch={true} showNotifications={false} />

        {/* Mobile Navigation */}
        <MobileNavigation />

        {/* Main Content */}
        <main>
          {/* Hero Section */}
          <HeroSection />

          {/* Homepage Rankings Section */}
          <section className="py-20 bg-gray-50" id="rankings">
            <div className="container mx-auto px-4">
              <div className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                  {t('HomepageRankings.title')}
                </h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                  {t('HomepageRankings.subtitle')}
                </p>
              </div>
              <HomepageRankings
                translations={{
                  reloadButton: t('HomepageRankings.reloadButton'),
                  popularAppsTitle: t('HomepageRankings.popularAppsTitle'),
                  newestAppsTitle: t('HomepageRankings.newestAppsTitle'),
                  topCreatorsTitle: t('HomepageRankings.topCreatorsTitle'),
                  updateTime: t('HomepageRankings.updateTime'),
                  cachedData: t('HomepageRankings.cachedData'),
                  staleData: t('HomepageRankings.staleData'),
                  manualRefresh: t('HomepageRankings.manualRefresh'),
                  updating: t('HomepageRankings.updating'),
                }}
              />
            </div>
          </section>

          {/* Features Section */}
          <FeaturesSection/>

          {/* Stats Section */}
           <StatsSection /> 

          {/* CTA Section */}
          <CTASection/> 
        </main>

        {/* Footer */}
        <Footer />

        {/* Bottom padding for mobile navigation */}
        <div className="h-16 md:h-0"></div>
      </div>
    </>
  );
}