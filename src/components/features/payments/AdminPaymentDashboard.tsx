'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { formatDistanceToNow } from 'date-fns'
import { zhTW } from 'date-fns/locale'
import { toast } from 'react-hot-toast'

interface AdminPaymentDashboardProps {
  className?: string
}

interface EscrowTransaction {
  _id: string
  amount: number
  currency: string
  user: {
    username: string
    displayName: string
    email: string
  }
  description: string
  escrowReleaseDate: Date
  createdAt: Date
  invoiceNumber: string
}

interface EscrowSummary {
  totalAmount: number
  totalTransactions: number
  overdueCount: number
}

export function AdminPaymentDashboard({ className }: AdminPaymentDashboardProps) {
  const [escrowTransactions, setEscrowTransactions] = useState<EscrowTransaction[]>([])
  const [escrowSummary, setEscrowSummary] = useState<EscrowSummary | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    loadEscrowData()
  }, [])

  const loadEscrowData = async () => {
    try {
      const response = await fetch('/api/payments/escrow')
      const data = await response.json()

      if (data.success) {
        setEscrowTransactions(data.data.transactions)
        setEscrowSummary(data.data.summary)
      } else {
        toast.error('載入託管資料失敗')
      }
    } catch (error) {
      console.error('Error loading escrow data:', error)
      toast.error('載入託管資料失敗')
    } finally {
      setIsLoading(false)
    }
  }

  const handleReleaseEscrow = async (transactionId: string) => {
    if (processingIds.has(transactionId)) return

    setProcessingIds(prev => new Set(prev).add(transactionId))

    try {
      const response = await fetch('/api/payments/escrow?action=release', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          transactionId
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast.success('託管資金已釋放')
        // Remove the transaction from the list
        setEscrowTransactions(prev => 
          prev.filter(t => t._id !== transactionId)
        )
        // Update summary
        if (escrowSummary) {
          const releasedTransaction = escrowTransactions.find(t => t._id === transactionId)
          if (releasedTransaction) {
            setEscrowSummary({
              ...escrowSummary,
              totalAmount: escrowSummary.totalAmount - releasedTransaction.amount,
              totalTransactions: escrowSummary.totalTransactions - 1
            })
          }
        }
      } else {
        toast.error(data.error?.message || '釋放託管資金失敗')
      }
    } catch (error) {
      console.error('Error releasing escrow:', error)
      toast.error('釋放託管資金失敗')
    } finally {
      setProcessingIds(prev => {
        const newSet = new Set(prev)
        newSet.delete(transactionId)
        return newSet
      })
    }
  }

  const formatAmount = (amount: number, currency: string = 'USD'): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount / 100) // Convert from cents
  }

  const isOverdue = (releaseDate: Date): boolean => {
    return new Date() > new Date(releaseDate)
  }

  if (isLoading) {
    return (
      <div className={className}>
        <Card>
          <CardContent className="p-6">
            <div className="text-center">載入中...</div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Summary Cards */}
      {escrowSummary && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                託管總金額
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatAmount(escrowSummary.totalAmount)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                託管交易數
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {escrowSummary.totalTransactions}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                逾期交易
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {escrowSummary.overdueCount}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Escrow Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>託管交易管理</CardTitle>
        </CardHeader>
        <CardContent>
          {escrowTransactions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              暫無託管交易
            </div>
          ) : (
            <div className="space-y-4">
              {escrowTransactions.map((transaction) => (
                <div
                  key={transaction._id}
                  className={`p-4 border rounded-lg ${
                    isOverdue(transaction.escrowReleaseDate) 
                      ? 'border-red-200 bg-red-50' 
                      : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-medium">
                          {transaction.description}
                        </span>
                        {isOverdue(transaction.escrowReleaseDate) && (
                          <Badge variant="destructive">逾期</Badge>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                        <div>
                          <p><strong>用戶:</strong> {transaction.user.displayName} (@{transaction.user.username})</p>
                          <p><strong>Email:</strong> {transaction.user.email}</p>
                          <p><strong>交易號:</strong> {transaction.invoiceNumber}</p>
                        </div>
                        <div>
                          <p><strong>金額:</strong> {formatAmount(transaction.amount, transaction.currency)}</p>
                          <p><strong>創建時間:</strong> {formatDistanceToNow(new Date(transaction.createdAt), {
                            addSuffix: true,
                            locale: zhTW
                          })}</p>
                          <p><strong>預定釋放:</strong> {formatDistanceToNow(new Date(transaction.escrowReleaseDate), {
                            addSuffix: true,
                            locale: zhTW
                          })}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="ml-4">
                      <Button
                        onClick={() => handleReleaseEscrow(transaction._id)}
                        disabled={processingIds.has(transaction._id)}
                        variant={isOverdue(transaction.escrowReleaseDate) ? "destructive" : "default"}
                      >
                        {processingIds.has(transaction._id) ? '處理中...' : '釋放資金'}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}