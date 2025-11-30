'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/Button';
import { ArrowRight, Sparkles, Rocket, Users } from 'lucide-react';

export function CTASection() {
  const t = useTranslations('CTASection');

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
              {t('mainCTA.title')}
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              {t('mainCTA.subtitle')}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                variant="secondary"
                asChild
                className="bg-white text-blue-600 hover:bg-gray-100"
              >
                <Link href="/signup" className="group">
                  {t('mainCTA.buttons.signUp')}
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
                  {t('mainCTA.buttons.browseApps')}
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
                <h3 className="text-xl font-bold text-gray-900">{t('roleBasedCTAs.developers.title')}</h3>
                <p className="text-green-700">{t('roleBasedCTAs.developers.subtitle')}</p>
              </div>
            </div>
            
            <ul className="space-y-3 mb-6 text-gray-700">
              <li className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                {t('roleBasedCTAs.developers.features.0')}
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                {t('roleBasedCTAs.developers.features.1')}
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                {t('roleBasedCTAs.developers.features.2')}
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                {t('roleBasedCTAs.developers.features.3')}
              </li>
            </ul>
            
            <Button variant="outline" asChild className="w-full border-green-300 text-green-700 hover:bg-green-50">
              <Link href="/creator/register">
                {t('roleBasedCTAs.developers.button')}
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
                <h3 className="text-xl font-bold text-gray-900">{t('roleBasedCTAs.users.title')}</h3>
                <p className="text-blue-700">{t('roleBasedCTAs.users.subtitle')}</p>
              </div>
            </div>
            
            <ul className="space-y-3 mb-6 text-gray-700">
              <li className="flex items-center">
                <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                {t('roleBasedCTAs.users.features.0')}
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                {t('roleBasedCTAs.users.features.1')}
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                {t('roleBasedCTAs.users.features.2')}
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                {t('roleBasedCTAs.users.features.3')}
              </li>
            </ul>
            
            <Button variant="outline" asChild className="w-full border-blue-300 text-blue-700 hover:bg-blue-50">
              <Link href="/signup">
                {t('roleBasedCTAs.users.button')}
              </Link>
            </Button>
          </div>
        </div>

        {/* Newsletter Signup */}
        <div className="mt-16 bg-gray-50 rounded-2xl p-8 text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">
            {t('newsletter.title')}
          </h3>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            {t('newsletter.subtitle')}
          </p>
          
          <div className="max-w-md mx-auto flex gap-3">
            <input
              type="email"
              placeholder={t('newsletter.placeholder')}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <Button>
              {t('newsletter.button')}
            </Button>
          </div>
          
          <p className="text-xs text-gray-500 mt-3">
            {t('newsletter.privacy')}
          </p>
        </div>
      </div>
    </section>
  );
}