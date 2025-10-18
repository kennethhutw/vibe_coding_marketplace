'use client'

import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Heart, TrendingUp, Users, DollarSign } from 'lucide-react'
import { useInvestmentStats } from '@/hooks/useInvestments'
import { formatDistanceToNow } from 'date-fns'

interface InvestmentStatsProps {
  appId: string
  showRecentInvestors?: boolean
  className?: string
}

export function InvestmentStats({ appId, showRecentInvestors = true, className }: InvestmentStatsProps) {
  const { stats, loading, error } = useInvestmentStats(appId)

  if (loading) {
    return (
      <Card className={`p-6 ${className}`}>
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
          </div>
        </div>
      </Card>
    )
  }

  if (error || !stats) {
    return (
      <Card className={`p-6 ${className}`}>
        <p className="text-sm text-gray-500 text-center">
          Unable to load investment statistics
        </p>
      </Card>
    )
  }

  const hasInvestments = stats.total.count > 0

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Main Stats */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <DollarSign className="w-5 h-5 mr-2 text-green-600" />
          Investment & Sponsorship
        </h3>

        {hasInvestments ? (
          <div className="grid grid-cols-2 gap-4">
            {/* Sponsorship Stats */}
            <div className="text-center p-4 bg-pink-50 rounded-lg">
              <div className="flex items-center justify-center mb-2">
                <Heart className="w-5 h-5 text-pink-600 mr-1" />
                <span className="text-sm font-medium text-pink-800">Sponsorships</span>
              </div>
              <div className="text-2xl font-bold text-pink-900">
                ${stats.sponsorship.totalAmount.toLocaleString()}
              </div>
              <div className="text-xs text-pink-700">
                {stats.sponsorship.count} sponsor{stats.sponsorship.count !== 1 ? 's' : ''}
              </div>
            </div>

            {/* Investment Stats */}
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="flex items-center justify-center mb-2">
                <TrendingUp className="w-5 h-5 text-green-600 mr-1" />
                <span className="text-sm font-medium text-green-800">Investments</span>
              </div>
              <div className="text-2xl font-bold text-green-900">
                ${stats.investment.totalAmount.toLocaleString()}
              </div>
              <div className="text-xs text-green-700">
                {stats.investment.count} investor{stats.investment.count !== 1 ? 's' : ''}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <DollarSign className="w-8 h-8 text-gray-400" />
            </div>
            <h4 className="text-lg font-medium text-gray-900 mb-2">
              No investments yet
            </h4>
            <p className="text-sm text-gray-600">
              Be the first to support this amazing app!
            </p>
          </div>
        )}

        {/* Total Summary */}
        {hasInvestments && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">Total Support:</span>
              <div className="text-right">
                <div className="text-lg font-bold text-gray-900">
                  ${stats.total.amount.toLocaleString()}
                </div>
                <div className="text-xs text-gray-600">
                  from {stats.total.count} supporter{stats.total.count !== 1 ? 's' : ''}
                </div>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Recent Investors */}
      {showRecentInvestors && stats.recentInvestors && stats.recentInvestors.length > 0 && (
        <Card className="p-6">
          <h4 className="text-md font-semibold text-gray-900 mb-4 flex items-center">
            <Users className="w-4 h-4 mr-2 text-blue-600" />
            Recent Supporters
          </h4>
          
          <div className="space-y-3">
            {stats.recentInvestors.slice(0, 5).map((investment) => (
              <div key={investment._id.toString()} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                    {investment.investor?.avatar ? (
                      <img 
                        src={investment.investor.avatar} 
                        alt={investment.investor.displayName}
                        className="w-8 h-8 rounded-full"
                      />
                    ) : (
                      <span className="text-xs font-medium text-gray-600">
                        {investment.investor?.displayName?.charAt(0) || '?'}
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {investment.investor?.displayName || 'Anonymous'}
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatDistanceToNow(new Date(investment.createdAt), { addSuffix: true })}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge 
                    variant={investment.type === 'sponsorship' ? 'secondary' : 'default'}
                    className={investment.type === 'sponsorship' ? 'bg-pink-100 text-pink-800' : 'bg-green-100 text-green-800'}
                  >
                    {investment.type === 'sponsorship' ? (
                      <Heart className="w-3 h-3 mr-1" />
                    ) : (
                      <TrendingUp className="w-3 h-3 mr-1" />
                    )}
                    ${investment.amount}
                  </Badge>
                </div>
              </div>
            ))}
          </div>

          {stats.recentInvestors.length > 5 && (
            <div className="mt-3 pt-3 border-t border-gray-200 text-center">
              <span className="text-xs text-gray-500">
                and {stats.recentInvestors.length - 5} more supporter{stats.recentInvestors.length - 5 !== 1 ? 's' : ''}
              </span>
            </div>
          )}
        </Card>
      )}
    </div>
  )
}