'use client'

import { Badge } from '@/components/ui/Badge'
import { Clock, CheckCircle, XCircle, Pause } from 'lucide-react'

interface AuctionStatusProps {
  status: 'pending' | 'active' | 'ended' | 'cancelled'
  className?: string
}

export default function AuctionStatus({ status, className = '' }: AuctionStatusProps) {
  const getStatusConfig = () => {
    switch (status) {
      case 'pending':
        return {
          label: 'Pending',
          variant: 'secondary' as const,
          icon: Pause,
          color: 'text-gray-600'
        }
      case 'active':
        return {
          label: 'Active',
          variant: 'default' as const,
          icon: Clock,
          color: 'text-green-600'
        }
      case 'ended':
        return {
          label: 'Ended',
          variant: 'secondary' as const,
          icon: CheckCircle,
          color: 'text-blue-600'
        }
      case 'cancelled':
        return {
          label: 'Cancelled',
          variant: 'destructive' as const,
          icon: XCircle,
          color: 'text-red-600'
        }
      default:
        return {
          label: 'Unknown',
          variant: 'secondary' as const,
          icon: Pause,
          color: 'text-gray-600'
        }
    }
  }
  
  const config = getStatusConfig()
  const Icon = config.icon
  
  return (
    <Badge variant={config.variant} className={`${className}`}>
      <Icon className="w-3 h-3 mr-1" />
      {config.label}
    </Badge>
  )
}