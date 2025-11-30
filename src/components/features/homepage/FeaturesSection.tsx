'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { 
  Search, 
  Gavel, 
  Heart, 
  Star, 
  Shield, 
  Zap,
  Users,
  TrendingUp,
  Code2,
  Lightbulb
} from 'lucide-react';

interface Feature {
  icon: React.ReactNode;
  title: string;
  description: string;
  href: string;
  color: string;
}

const colorClasses = {
  blue: {
    bg: 'bg-blue-100',
    text: 'text-blue-600',
    hover: 'hover:bg-blue-50'
  },
  purple: {
    bg: 'bg-purple-100',
    text: 'text-purple-600',
    hover: 'hover:bg-purple-50'
  },
  green: {
    bg: 'bg-green-100',
    text: 'text-green-600',
    hover: 'hover:bg-green-50'
  },
  red: {
    bg: 'bg-red-100',
    text: 'text-red-600',
    hover: 'hover:bg-red-50'
  },
  yellow: {
    bg: 'bg-yellow-100',
    text: 'text-yellow-600',
    hover: 'hover:bg-yellow-50'
  },
  indigo: {
    bg: 'bg-indigo-100',
    text: 'text-indigo-600',
    hover: 'hover:bg-indigo-50'
  }
};

export function FeaturesSection() {
  const t = useTranslations('FeaturesSection');

  const features: Feature[] = [
    {
      icon: <Search className="h-6 w-6" />,
      title: t('features.smartSearch.title'),
      description: t('features.smartSearch.description'),
      href: '/apps',
      color: 'blue'
    },
    {
      icon: <Gavel className="h-6 w-6" />,
      title: t('features.auctionSystem.title'),
      description: t('features.auctionSystem.description'),
      href: '/auctions',
      color: 'purple'
    },
    {
      icon: <Users className="h-6 w-6" />,
      title: t('features.creatorShowcase.title'),
      description: t('features.creatorShowcase.description'),
      href: '/creators',
      color: 'green'
    },
    {
      icon: <Heart className="h-6 w-6" />,
      title: t('features.investmentSponsorship.title'),
      description: t('features.investmentSponsorship.description'),
      href: '/invest',
      color: 'red'
    },
    {
      icon: <Lightbulb className="h-6 w-6" />,
      title: t('features.wishingWell.title'),
      description: t('features.wishingWell.description'),
      href: '/wishlist',
      color: 'yellow'
    },
    {
      icon: <Shield className="h-6 w-6" />,
      title: t('features.securityGuarantee.title'),
      description: t('features.securityGuarantee.description'),
      href: '/security',
      color: 'indigo'
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            {t('title')}
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            {t('subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const colors = colorClasses[feature.color as keyof typeof colorClasses];
            
            return (
              <Link
                key={index}
                href={feature.href}
                className={`group p-6 bg-white rounded-xl border border-gray-200 ${colors.hover} transition-all duration-300 hover:shadow-lg hover:border-gray-300`}
              >
                <div className="flex items-start space-x-4">
                  <div className={`flex-shrink-0 w-12 h-12 ${colors.bg} rounded-lg flex items-center justify-center ${colors.text} group-hover:scale-110 transition-transform duration-300`}>
                    {feature.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-gray-700 transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
                
                <div className="mt-4 flex items-center text-sm font-medium text-gray-500 group-hover:text-gray-700 transition-colors">
                  <span>{t('learnMore')}</span>
                  <svg 
                    className="ml-1 w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Additional highlights */}
        <div className="mt-16 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                <Code2 className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{t('highlights.openSource.title')}</h3>
              <p className="text-gray-600 text-sm">
                {t('highlights.openSource.description')}
              </p>
            </div>
            
            <div>
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                <Zap className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{t('highlights.fastDeployment.title')}</h3>
              <p className="text-gray-600 text-sm">
                {t('highlights.fastDeployment.description')}
              </p>
            </div>
            
            <div>
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                <TrendingUp className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{t('highlights.dataAnalysis.title')}</h3>
              <p className="text-gray-600 text-sm">
                {t('highlights.dataAnalysis.description')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}