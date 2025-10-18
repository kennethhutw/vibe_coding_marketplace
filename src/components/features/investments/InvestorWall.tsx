'use client'

import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Heart, TrendingUp, Crown, Star, Award } from 'lucide-react'
import { useInvestments } from '@/hooks/useInvestments'
import { formatDistanceToNow } from 'date-fns'
import { Investment } from '@/types'

interface InvestorWallProps {
  appId: string
  title?: string
  showTopInvestors?: boolean
  maxInvestors?: number
  className?: string
}

interface InvestorTier {
  name: string
  minAmount: number
  icon: React.ReactNode
  color: string
  bgColor: string
}

const INVESTOR_TIERS: InvestorTier[] = [
  {
    name: 'Diamond',
    minAmount: 5000,
    icon: <Crown className="w-4 h-4" />,
    color: 'text-purple-700',
    bgColor: 'bg-purple-100'
  },
  {
    name: 'Gold',
    minAmount: 1000,
    icon: <Award className="w-4 h-4" />,
    color: 'text-yellow-700',
    bgColor: 'bg-yellow-100'
  },
  {
    name: 'Silver',
    minAmount: 250,
    icon: <Star className="w-4 h-4" />,
    color: 'text-gray-700',
    bgColor: 'bg-gray-100'
  },
  {
    name: 'Bronze',
    minAmount: 50,
    icon: <TrendingUp className="w-4 h-4" />,
    color: 'text-orange-700',
    bgColor: 'bg-orange-100'
  }
]

function getInvestorTier(amount: number): InvestorTier {
  return INVESTOR_TIERS.find(tier => amount >= tier.minAmount) || INVESTOR_TIERS[INVESTOR_TIERS.length - 1]
}

interface InvestorCardProps {
  investment: Investment
  showAmount?: boolean
  size?: 'sm' | 'md' | 'lg'
}

function InvestorCard({ investment, showAmount = true, size = 'md' }: InvestorCardProps) {
  const tier = getInvestorTier(investment.amount)
  const isAnonymous = investment.isAnonymous || !investment.investor
  
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-12 h-12 text-sm',
    lg: 'w-16 h-16 text-base'
  }

  return (
    <div className="flex items-center space-x-3 p-3 bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow">
      {/* Avatar */}
      <div className={`${sizeClasses[size]} bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 relative`}>
        {!isAnonymous && investment.investor?.avatar ? (
          <img 
            src={investment.investor.avatar} 
            alt={investment.investor.displayName}
            className={`${sizeClasses[size]} rounded-full object-cover`}
          />
        ) : (
          <span className="font-medium text-gray-600">
            {!isAnonymous && investment.investor?.displayName 
              ? investment.investor.displayName.charAt(0).toUpperCase()
              : '?'
            }
          </span>
        )}
        
        {/* Tier Badge */}
        <div className={`absolute -bottom-1 -right-1 ${tier.bgColor} ${tier.color} rounded-full p-1`}>
          {tier.icon}
        </div>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center space-x-2">
          <h4 className="font-medium text-gray-900 truncate">
            {isAnonymous ? 'Anonymous Supporter' : investment.investor?.displayName || 'Unknown'}
          </h4>
          <Badge 
            variant="outline"
            className={`${tier.bgColor} ${tier.color} border-current`}
          >
            {tier.name}
          </Badge>
        </div>
        
        <div className="flex items-center space-x-2 mt-1">
          <div className="flex items-center space-x-1">
            {investment.type === 'sponsorship' ? (
              <Heart className="w-3 h-3 text-pink-600" />
            ) : (
              <TrendingUp className="w-3 h-3 text-green-600" />
            )}
            <span className="text-xs text-gray-600 capitalize">
              {investment.type}
            </span>
          </div>
          
          {showAmount && (
            <span className="text-sm font-medium text-gray-900">
              ${investment.amount.toLocaleString()}
            </span>
          )}
          
          <span className="text-xs text-gray-500">
            {formatDistanceToNow(new Date(investment.createdAt), { addSuffix: true })}
          </span>
        </div>

        {/* Message */}
        {investment.message && (
          <p className="text-xs text-gray-600 mt-2 line-clamp-2 italic">
            "{investment.message}"
          </p>
        )}
      </div>
    </div>
  )
}

export function InvestorWall({ 
  appId, 
  title = "Our Amazing Supporters", 
  showTopInvestors = true,
  maxInvestors = 20,
  className 
}: InvestorWallProps) {
  const { investments, loading, error } = useInvestments({ 
    appId, 
    status: 'completed',
    limit: maxInvestors 
  })

  if (loading) {
    return (
      <Card className={`p-6 ${className}`}>
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          <div className="grid gap-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-16 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </Card>
    )
  }

  if (error || !investments.length) {
    return (
      <Card className={`p-6 text-center ${className}`}>
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Heart className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No supporters yet
        </h3>
        <p className="text-sm text-gray-600">
          Be the first to show your support for this amazing app!
        </p>
      </Card>
    )
  }

  // Group investments by tier for top investors section
  const investmentsByTier = INVESTOR_TIERS.reduce((acc, tier) => {
    acc[tier.name] = investments.filter(inv => getInvestorTier(inv.amount).name === tier.name)
    return acc
  }, {} as Record<string, Investment[]>)

  const topInvestors = investments
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5)

  return (
    <div className={`space-y-6 ${className}`}>
      <Card className="p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6 text-center">
          {title}
        </h3>

        {/* Top Investors Highlight */}
        {showTopInvestors && topInvestors.length > 0 && (
          <div className="mb-8">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Crown className="w-5 h-5 mr-2 text-purple-600" />
              Top Supporters
            </h4>
            <div className="grid gap-3">
              {topInvestors.map((investment, index) => (
                <div key={investment._id.toString()} className="relative">
                  {index === 0 && (
                    <div className="absolute -left-2 -top-2 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center z-10">
                      <Crown className="w-3 h-3 text-yellow-800" />
                    </div>
                  )}
                  <InvestorCard investment={investment} size="lg" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tier Breakdown */}
        <div className="mb-8">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">
            Supporter Tiers
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {INVESTOR_TIERS.map(tier => {
              const tierInvestors = investmentsByTier[tier.name] || []
              const tierTotal = tierInvestors.reduce((sum, inv) => sum + inv.amount, 0)
              
              return (
                <div key={tier.name} className={`${tier.bgColor} rounded-lg p-4 text-center`}>
                  <div className={`${tier.color} mb-2 flex justify-center`}>
                    {tier.icon}
                  </div>
                  <div className={`text-lg font-bold ${tier.color}`}>
                    {tierInvestors.length}
                  </div>
                  <div className={`text-xs ${tier.color} font-medium`}>
                    {tier.name}
                  </div>
                  <div className={`text-xs ${tier.color} mt-1`}>
                    ${tierTotal.toLocaleString()}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* All Supporters */}
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-4">
            All Supporters ({investments.length})
          </h4>
          <div className="grid gap-3 max-h-96 overflow-y-auto">
            {investments.map(investment => (
              <InvestorCard 
                key={investment._id.toString()} 
                investment={investment}
                showAmount={false}
              />
            ))}
          </div>
        </div>

        {/* Summary Stats */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {investments.length}
              </div>
              <div className="text-sm text-gray-600">Total Supporters</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                ${investments.reduce((sum, inv) => sum + inv.amount, 0).toLocaleString()}
              </div>
              <div className="text-sm text-gray-600">Total Raised</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                ${Math.round(investments.reduce((sum, inv) => sum + inv.amount, 0) / investments.length).toLocaleString()}
              </div>
              <div className="text-sm text-gray-600">Average Support</div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}