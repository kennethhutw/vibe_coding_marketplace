'use client'

import { useState, useEffect } from 'react'
import { usePayments } from '@/hooks/usePayments'
import { Transaction } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { formatDistanceToNow } from 'date-fns'
import { zhTW } from 'date-fns/locale'

interface TransactionHistoryProps {
  userId?: string
  limit?: number
  showFilters?: boolean
}

export function TransactionHistory({ 
  userId, 
  limit = 20, 
  showFilters = true 
}: TransactionHistoryProps) {
  const { getTransactionHistory, formatAmount, isLoading } = usePayments()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [pagination, setPagination] = useState<any>(null)
  const [filters, setFilters] = useState({
    type: '',
    status: '',
    dateRange: ''
  })

  useEffect(() => {
    loadTransactions()
  }, [filters])

  const loadTransactions = async () => {
    const result = await getTransactionHistory({
      ...filters,
      limit
    })
    
    if (result) {
      setTransactions(result.transactions)
      setPagination(result.pagination)
    }
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success'
      case 'pending':
        return 'warning'
      case 'failed':
      case 'cancelled':
        return 'destructive'
      case 'refunded':
        return 'secondary'
      default:
        return 'default'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return '已完成'
      case 'pending':
        return '處理中'
      case 'processing':
        return '處理中'
      case 'failed':
        return '失敗'
      case 'cancelled':
        return '已取消'
      case 'refunded':
        return '已退款'
      default:
        return status
    }
  }

  const getTypeText = (type: string) => {
    switch (type) {
      case 'auction_payment':
        return '拍賣付款'
      case 'investment':
        return '投資'
      case 'sponsorship':
        return '贊助'
      case 'refund':
        return '退款'
      case 'dispute_resolution':
        return '爭議解決'
      default:
        return type
    }
  }

  if (isLoading && transactions.length === 0) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">載入中...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      {showFilters && (
        <Card>
          <CardHeader>
            <CardTitle>篩選條件</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <select
                value={filters.type}
                onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                className="px-3 py-2 border rounded-md"
              >
                <option value="">所有類型</option>
                <option value="auction_payment">拍賣付款</option>
                <option value="investment">投資</option>
                <option value="sponsorship">贊助</option>
                <option value="refund">退款</option>
              </select>

              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="px-3 py-2 border rounded-md"
              >
                <option value="">所有狀態</option>
                <option value="completed">已完成</option>
                <option value="pending">處理中</option>
                <option value="failed">失敗</option>
                <option value="refunded">已退款</option>
              </select>

              <select
                value={filters.dateRange}
                onChange={(e) => setFilters({ ...filters, dateRange: e.target.value })}
                className="px-3 py-2 border rounded-md"
              >
                <option value="">所有時間</option>
                <option value="7d">過去 7 天</option>
                <option value="30d">過去 30 天</option>
                <option value="90d">過去 90 天</option>
                <option value="1y">過去一年</option>
              </select>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Transaction List */}
      <Card>
        <CardHeader>
          <CardTitle>交易記錄</CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              暫無交易記錄
            </div>
          ) : (
            <div className="space-y-4">
              {transactions.map((transaction) => (
                <div
                  key={transaction._id.toString()}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium">
                        {getTypeText(transaction.type)}
                      </span>
                      <Badge variant={getStatusBadgeVariant(transaction.status)}>
                        {getStatusText(transaction.status)}
                      </Badge>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-1">
                      {transaction.description}
                    </p>
                    
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>
                        交易號: {transaction.invoiceNumber}
                      </span>
                      <span>
                        {formatDistanceToNow(new Date(transaction.createdAt), {
                          addSuffix: true,
                          locale: zhTW
                        })}
                      </span>
                      {transaction.paymentMethod && (
                        <span>
                          {transaction.paymentMethod.brand?.toUpperCase()} 
                          {transaction.paymentMethod.last4 && ` ****${transaction.paymentMethod.last4}`}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className={`font-semibold ${
                      transaction.amount < 0 ? 'text-red-600' : 'text-green-600'
                    }`}>
                      {transaction.amount < 0 ? '-' : '+'}
                      {formatAmount(Math.abs(transaction.amount / 100), transaction.currency)}
                    </div>
                    
                    {transaction.fees.total > 0 && (
                      <div className="text-xs text-gray-500">
                        手續費: {formatAmount(transaction.fees.total / 100, transaction.currency)}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            disabled={pagination.currentPage === 1}
            onClick={() => {
              // Handle previous page
            }}
          >
            上一頁
          </Button>
          
          <span className="px-4 py-2 text-sm">
            第 {pagination.currentPage} 頁，共 {pagination.totalPages} 頁
          </span>
          
          <Button
            variant="outline"
            disabled={pagination.currentPage === pagination.totalPages}
            onClick={() => {
              // Handle next page
            }}
          >
            下一頁
          </Button>
        </div>
      )}
    </div>
  )
}