'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, Users, Target, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { InvestmentModal } from './InvestmentModal';

interface FundingCampaign {
  _id: string;
  title: string;
  description: string;
  fundingGoal: number;
  currentFunding: number;
  fundingProgress: number;
  daysRemaining: number;
  totalBackers: number;
  category: string;
  status: string;
  app: {
    _id: string;
    title: string;
    description: string;
    media: {
      logo: string;
      screenshots: string[];
    };
  };
  creator: {
    _id: string;
    username: string;
    displayName: string;
    avatar?: string;
  };
  rewards: Array<{
    tier: string;
    title: string;
    description: string;
    minimumAmount: number;
    currentBackers: number;
    maxBackers?: number;
  }>;
}

interface FundingCampaignCardProps {
  campaign: FundingCampaign;
}

export function FundingCampaignCard({ campaign }: FundingCampaignCardProps) {
  const [showInvestmentModal, setShowInvestmentModal] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'funded':
        return 'bg-blue-100 text-blue-800';
      case 'expired':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 100) return 'bg-green-500';
    if (progress >= 75) return 'bg-blue-500';
    if (progress >= 50) return 'bg-yellow-500';
    return 'bg-gray-400';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
        {/* Campaign Image */}
        <div className="relative h-48 bg-gray-100">
          {campaign.app.media.logo ? (
            <Image
              src={campaign.app.media.logo}
              alt={campaign.title}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-full bg-gradient-to-br from-blue-500 to-purple-600">
              <span className="text-white text-2xl font-bold">
                {campaign.title.charAt(0)}
              </span>
            </div>
          )}
          
          {/* Status Badge */}
          <div className="absolute top-3 right-3">
            <Badge className={getStatusColor(campaign.status)}>
              {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
            </Badge>
          </div>

          {/* Category Badge */}
          <div className="absolute top-3 left-3">
            <Badge variant="secondary">
              {campaign.category}
            </Badge>
          </div>
        </div>

        <div className="p-6">
          {/* Title and Description */}
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
              {campaign.title}
            </h3>
            <p className="text-sm text-gray-600 line-clamp-3">
              {campaign.description}
            </p>
          </div>

          {/* Creator */}
          <div className="flex items-center mb-4">
            {campaign.creator.avatar ? (
              <Image
                src={campaign.creator.avatar}
                alt={campaign.creator.displayName}
                width={24}
                height={24}
                className="rounded-full"
              />
            ) : (
              <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
                <span className="text-xs text-gray-600">
                  {campaign.creator.displayName.charAt(0)}
                </span>
              </div>
            )}
            <span className="ml-2 text-sm text-gray-600">
              by {campaign.creator.displayName}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700">
                {formatCurrency(campaign.currentFunding)} raised
              </span>
              <span className="text-sm text-gray-500">
                {campaign.fundingProgress.toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(campaign.fundingProgress)}`}
                style={{ width: `${Math.min(campaign.fundingProgress, 100)}%` }}
              />
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-4 text-center">
            <div>
              <div className="flex items-center justify-center mb-1">
                <Target className="w-4 h-4 text-gray-400" />
              </div>
              <div className="text-sm font-medium text-gray-900">
                {formatCurrency(campaign.fundingGoal)}
              </div>
              <div className="text-xs text-gray-500">Goal</div>
            </div>
            <div>
              <div className="flex items-center justify-center mb-1">
                <Users className="w-4 h-4 text-gray-400" />
              </div>
              <div className="text-sm font-medium text-gray-900">
                {campaign.totalBackers}
              </div>
              <div className="text-xs text-gray-500">Backers</div>
            </div>
            <div>
              <div className="flex items-center justify-center mb-1">
                <Calendar className="w-4 h-4 text-gray-400" />
              </div>
              <div className="text-sm font-medium text-gray-900">
                {campaign.daysRemaining}
              </div>
              <div className="text-xs text-gray-500">Days left</div>
            </div>
          </div>

          {/* Minimum Investment */}
          {campaign.rewards.length > 0 && (
            <div className="mb-4 p-3 bg-gray-50 rounded-md">
              <div className="text-xs text-gray-500 mb-1">Starting from</div>
              <div className="text-lg font-bold text-green-600">
                {formatCurrency(Math.min(...campaign.rewards.map(r => r.minimumAmount)))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex space-x-2">
            <Button
              onClick={() => setShowInvestmentModal(true)}
              className="flex-1"
              disabled={campaign.status !== 'active'}
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Invest
            </Button>
            <Link href={`/invest/${campaign._id}`} className="flex-1">
              <Button variant="outline" className="w-full">
                View Details
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Investment Modal */}
      <InvestmentModal
        isOpen={showInvestmentModal}
        onClose={() => setShowInvestmentModal(false)}
        campaign={campaign}
      />
    </>
  );
}