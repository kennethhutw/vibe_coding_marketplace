'use client'

import { useState, useEffect } from 'react'
import { Clock } from 'lucide-react'

interface AuctionTimerProps {
  endTime: Date
  onTimeUp?: () => void
  showLabel?: boolean
  compact?: boolean
  className?: string
}

interface TimeRemaining {
  days: number
  hours: number
  minutes: number
  seconds: number
  total: number
}

export default function AuctionTimer({
  endTime,
  onTimeUp,
  showLabel = false,
  compact = false,
  className = ''
}: AuctionTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState<TimeRemaining>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    total: 0
  })
  
  const calculateTimeRemaining = (): TimeRemaining => {
    const now = new Date().getTime()
    const end = new Date(endTime).getTime()
    const total = end - now
    
    if (total <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 }
    }
    
    const days = Math.floor(total / (1000 * 60 * 60 * 24))
    const hours = Math.floor((total % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((total % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((total % (1000 * 60)) / 1000)
    
    return { days, hours, minutes, seconds, total }
  }
  
  useEffect(() => {
    const updateTimer = () => {
      const remaining = calculateTimeRemaining()
      setTimeRemaining(remaining)
      
      if (remaining.total <= 0 && onTimeUp) {
        onTimeUp()
      }
    }
    
    // Update immediately
    updateTimer()
    
    // Update every second
    const interval = setInterval(updateTimer, 1000)
    
    return () => clearInterval(interval)
  }, [endTime, onTimeUp])
  
  if (timeRemaining.total <= 0) {
    return (
      <div className={`flex items-center gap-1 text-red-500 ${className}`}>
        <Clock className="w-4 h-4" />
        <span className="font-medium">Ended</span>
      </div>
    )
  }
  
  const formatTime = (value: number): string => {
    return value.toString().padStart(2, '0')
  }
  
  const getUrgencyColor = (): string => {
    if (timeRemaining.total < 60 * 60 * 1000) { // Less than 1 hour
      return 'text-red-500'
    } else if (timeRemaining.total < 24 * 60 * 60 * 1000) { // Less than 1 day
      return 'text-orange-500'
    }
    return 'text-gray-600'
  }
  
  if (compact) {
    let displayText = ''
    
    if (timeRemaining.days > 0) {
      displayText = `${timeRemaining.days}d ${timeRemaining.hours}h`
    } else if (timeRemaining.hours > 0) {
      displayText = `${timeRemaining.hours}h ${timeRemaining.minutes}m`
    } else {
      displayText = `${timeRemaining.minutes}m ${timeRemaining.seconds}s`
    }
    
    return (
      <div className={`flex items-center gap-1 ${getUrgencyColor()} ${className}`}>
        <Clock className="w-4 h-4" />
        <span className="font-medium text-sm">{displayText}</span>
      </div>
    )
  }
  
  return (
    <div className={`${className}`}>
      {showLabel && (
        <div className="flex items-center gap-1 mb-2 text-sm text-gray-600">
          <Clock className="w-4 h-4" />
          <span>Time Remaining</span>
        </div>
      )}
      
      <div className={`flex items-center gap-2 ${getUrgencyColor()}`}>
        {timeRemaining.days > 0 && (
          <div className="text-center">
            <div className="text-2xl font-bold">{formatTime(timeRemaining.days)}</div>
            <div className="text-xs uppercase tracking-wide">Days</div>
          </div>
        )}
        
        {(timeRemaining.days > 0 || timeRemaining.hours > 0) && (
          <>
            {timeRemaining.days > 0 && <div className="text-2xl font-bold">:</div>}
            <div className="text-center">
              <div className="text-2xl font-bold">{formatTime(timeRemaining.hours)}</div>
              <div className="text-xs uppercase tracking-wide">Hours</div>
            </div>
          </>
        )}
        
        <div className="text-2xl font-bold">:</div>
        <div className="text-center">
          <div className="text-2xl font-bold">{formatTime(timeRemaining.minutes)}</div>
          <div className="text-xs uppercase tracking-wide">Min</div>
        </div>
        
        <div className="text-2xl font-bold">:</div>
        <div className="text-center">
          <div className="text-2xl font-bold">{formatTime(timeRemaining.seconds)}</div>
          <div className="text-xs uppercase tracking-wide">Sec</div>
        </div>
      </div>
    </div>
  )
}