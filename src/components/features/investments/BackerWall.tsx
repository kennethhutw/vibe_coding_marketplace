'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Heart, Crown, Star, Gift } from 'lucide-react';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

interface Backer {
  _id: string;
  investor: {
    _id: string;
    username: string;
    displayName: string;
    avatar?: string;
  } | null;
  amount: number;
  message?: string;
  rewardTier?: string;
  isAnonymous: boolean;
  createdAt: string;
}

interface BackerWallProps {
  campaignId?: string;
  appId?: string;
  type?: 'investment' | 'sponsorship' | 'all';
  limit?: number;
  showMessages?: boolean;
  className?: string;
}

export function BackerWall({
  campaignId,
  appId,
  type = 'all',
  limit = 50,
  showMessages = true,
  className = ''
}: BackerWallProps) {
  const [backers, setBackers] = useState<Backer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalAmount, setTotalAmount] = useState(0);
  const [totalBackers, setTotalBackers] = useState(0);

  useEffect(() => {
    fetchBackers();
  }, [campaignId, appId, type, limit]);

  const fetchBackers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        limit: limit.toString(),
        ...(campaignId && { campaignId }),
        ...(appId && { appId }),
        ...(type !== 'all' && { type })
      });

      const response = await fetch(`/api/investments/backers?${params}`);
      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch backers');
      }

      setBackers(result.data.backers);
      setTotalAmount(result.data.totalAmount || 0);
      setTotalBackers(result.data.totalBackers || 0);
      setError(null);
    } catch (err) {
      console.error('Error fetching backers:', err);
      setError(err instanceof Error ? err.message : 'Failed to load backers');
    } finally {
      setLoading(false);
    }
  };

  const getTierIcon = (amount: number) => {
    if (amount >= 1000) return <Crown className="w-4 h-4 text-yellow-500" />;
    if (amount >= 500) return <Star className="w-4 h-4 text-purple-500" />;
    if (amount >= 100) return <Gift className="w-4 h-4 text-blue-500" />;
    return <Heart className="w-4 h-4 text-pink-500" />;
  };

  const getTierLabel = (amount: number) => {
    if (amount >= 1000) return 'Gold Supporter';
    if (amount >= 500) return 'Silver Supporter';
    if (amount >= 100) return 'Bronze Supporter';
    return 'Supporter';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <LoadingSpinner size="md" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8 text-red-600">
        {error}
      </div>
    );
  }

  if (backers.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No backers yet. Be the first to support this project!
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Summary */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
        <div className="text-center">
          <div className="text-3xl font-bold text-gray-900 mb-2">
            {formatCurrency(totalAmount)}
          </div>
          <div className="text-gray-600">
            raised from {totalBackers} supporter{totalBackers !== 1 ? 's' : ''}
          </div>
        </div>
      </div>

      {/* Top Supporters */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Top Supporters
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {backers
            .filter(backer => !backer.isAnonymous && backer.investor)
            .sort((a, b) => b.amount - a.amount)
            .slice(0, 6)
            .map((backer) => (
              <div
                key={backer._id}
                className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center space-x-3 mb-3">
                  {backer.investor?.avatar ? (
                    <Image
                      src={backer.investor.avatar}
                      alt={backer.investor.displayName}
                      width={40}
                      height={40}
                      className="rounded-full"
                    />
                  ) : (
                    <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium text-gray-600">
                        {backer.investor?.displayName.charAt(0)}
                      </span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {backer.investor?.displayName}
                      </p>
                      {getTierIcon(backer.amount)}
                    </div>
                    <p className="text-xs text-gray-500">
                      {getTierLabel(backer.amount)}
                    </p>
                  </div>
                </div>
                
                <div className="flex justify-between items-center mb-2">
                  <span className="text-lg font-bold text-green-600">
                    {formatCurrency(backer.amount)}
                  </span>
                  <span className="text-xs text-gray-500">
                    {formatDate(backer.createdAt)}
                  </span>
                </div>

                {showMessages && backer.message && (
                  <div className="bg-gray-50 rounded-md p-3">
                    <p className="text-sm text-gray-700 italic">
                      "{backer.message}"
                    </p>
                  </div>
                )}
              </div>
            ))}
        </div>
      </div>

      {/* All Supporters */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          All Supporters ({totalBackers})
        </h3>
        <div className="bg-white rounded-lg border border-gray-200 divide-y divide-gray-200">
          {backers.map((backer) => (
            <div key={backer._id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {backer.isAnonymous || !backer.investor ? (
                    <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                      <span className="text-xs text-gray-600">?</span>
                    </div>
                  ) : (
                    <>
                      {backer.investor.avatar ? (
                        <Image
                          src={backer.investor.avatar}
                          alt={backer.investor.displayName}
                          width={32}
                          height={32}
                          className="rounded-full"
                        />
                      ) : (
                        <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                          <span className="text-xs font-medium text-gray-600">
                            {backer.investor.displayName.charAt(0)}
                          </span>
                        </div>
                      )}
                    </>
                  )}
                  
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-gray-900">
                        {backer.isAnonymous || !backer.investor
                          ? 'Anonymous Supporter'
                          : backer.investor.displayName
                        }
                      </span>
                      {getTierIcon(backer.amount)}
                    </div>
                    <div className="flex items-center space-x-2 text-xs text-gray-500">
                      <span>{getTierLabel(backer.amount)}</span>
                      <span>•</span>
                      <span>{formatDate(backer.createdAt)}</span>
                    </div>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-sm font-bold text-green-600">
                    {formatCurrency(backer.amount)}
                  </div>
                  {backer.rewardTier && (
                    <div className="text-xs text-gray-500">
                      {backer.rewardTier}
                    </div>
                  )}
                </div>
              </div>
              
              {showMessages && backer.message && (
                <div className="mt-3 bg-gray-50 rounded-md p-3">
                  <p className="text-sm text-gray-700 italic">
                    "{backer.message}"
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}