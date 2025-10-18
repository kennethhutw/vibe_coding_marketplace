'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Pagination } from '@/components/common/Pagination'
import { formatDistanceToNow } from 'date-fns'
import { zhTW } from 'date-fns/locale'
import { 
  CreditCard, 
  ArrowUpRight, 
  ArrowDownLeft, 
  CheckCircle, 
  XCircle, 
  Clock,
  Download,
  Receipt
} from 'lucide-react'

interface Transaction {
  _id: string
  type: 'auction_payment' | 'investment' | 'sponsorship' | 'refund'
  status: 'pending' | 'completed' | 'failed' | 'cancelled'
  amount: number
  currency: string
  description: string
  relatedItem: {
    _id: string
    title: string
    type: 'auction' | 'app' | 'project'
    image?: string
  }
  paymentMethod: {
    type: 'card' | 'bank_transfer' | 'paypal'
    last4?: string
    brand?: string
  }
  fees?: {
    platform: number
    payment: number
    total: number
  }
  receiptUrl?: string
  createdAt: Date
  completedAt?: Date
}

interface TransactionHistoryProps {
  limit?: number
  showHeader?: boolean
}

export function TransactionHistory({ limit, showHeader = true }: TransactionHistoryProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [filter, setFilter] = useState<'all' | 'completed' | 'pending' | 'failed'>('all')
  const [dateRange, setDateRange] = useState<'all' | '30d' | '90d' | '1y'>('all')

  useEffect(() => {
    fetchTransactionHistory()
  }, [currentPage, filter, dateRange, limit])

  const fetchTransactionHistory = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: currentPage.toString(),
        filter,
        dateRange,
        ...(limit && { limit: limit.toString() })
      })
      
      const response = await fetch(`/api/user/transactions?${params}`)
      if (response.ok) {
        const data = await response.json()
        setTransactions(data.transactions)
        setTotalPages(data.totalPages)
      }
    } catch (error) {
      console.error('Failed to fetch transaction history:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTransactionIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'auction_payment':
        return <ArrowUpRight className="h-5 w-5 text-red-500" />
      case 'investment':
      case 'sponsorship':
        return <ArrowUpRight className="h-5 w-5 text-blue-500" />
      case 'refund':
        return <ArrowDownLeft className="h-5 w-5 text-green-500" />
      default:
        return <CreditCard className="h-5 w-5 text-gray-500" />
    }
  }

  const getStatusBadge = (status: Transaction['status']) => {
    switch (status) {
      case 'completed':
        return (
          <Badge variant="success" className="flex items-center gap-1">
            <CheckCircle className="h-3 w-3" />
            已完成
          </Badge>
        )
      case 'pending':
        return (
          <Badge variant="warning" className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            處理中
          </Badge>
        )
      case 'failed':
        return (
          <Badge variant="destructive" className="flex items-center gap-1">
            <XCircle className="h-3 w-3" />
            失敗
          </Badge>
        )
      case 'cancelled':
        return (
          <Badge variant="secondary" className="flex items-center gap-1">
            <XCircle className="h-3 w-3" />
            已取消
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getTypeLabel = (type: Transaction['type']) => {
    switch (type) {
      case 'auction_payment':
        return '拍賣付款'
      case 'investment':
        return '投資'
      case 'sponsorship':
        return '贊助'
      case 'refund':
        return '退款'
      default:
        return type
    }
  }

  const downloadReceipt = async (transactionId: string) => {
    try {
      const response = await fetch(`/api/user/transactions/${transactionId}/receipt`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `receipt-${transactionId}.pdf`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      }
    } catch (error) {
      console.error('Failed to download receipt:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <div>
      {showHeader && (
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">交易歷史</h2>
          <div className="flex gap-4">
            <div className="flex gap-2">
              {(['all', 'completed', 'pending', 'failed'] as const).map((filterType) => (
                <button
                  key={filterType}
                  onClick={() => {
                    setFilter(filterType)
                    setCurrentPage(1)
                  }}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                    filter === filterType
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {filterType === 'all' && '全部'}
                  {filterType === 'completed' && '已完成'}
                  {filterType === 'pending' && '處理中'}
                  {filterType === 'failed' && '失敗'}
                </button>
              ))}
            </div>
            
            <div className="flex gap-2">
              {(['all', '30d', '90d', '1y'] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => {
                    setDateRange(range)
                    setCurrentPage(1)
                  }}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                    dateRange === range
                      ? 'bg-gray-100 text-gray-700'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {range === 'all' && '全部時間'}
                  {range === '30d' && '30天'}
                  {range === '90d' && '90天'}
                  {range === '1y' && '1年'}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {transactions.length === 0 ? (
        <Card className="p-8 text-center">
          <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">尚無交易記錄</h3>
          <p className="text-gray-500">您的交易記錄將會顯示在這裡</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {transactions.map((transaction) => (
            <Card key={transaction._id} className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4 flex-1">
                  <div className="flex-shrink-0">
                    {getTransactionIcon(transaction.type)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-medium text-gray-900">
                        {getTypeLabel(transaction.type)}
                      </h3>
                      {getStatusBadge(transaction.status)}
                    </div>
                    
                    <p className="text-gray-600 mb-2">{transaction.description}</p>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>
                        {formatDistanceToNow(new Date(transaction.createdAt), { 
                          locale: zhTW, 
                          addSuffix: true 
                        })}
                      </span>
                      
                      {transaction.paymentMethod && (
                        <span>
                          {transaction.paymentMethod.brand} ****{transaction.paymentMethod.last4}
                        </span>
                      )}
                      
                      {transaction.completedAt && (
                        <span>
                          完成於 {new Date(transaction.completedAt).toLocaleDateString('zh-TW')}
                        </span>
                      )}
                    </div>

                    {transaction.fees && (
                      <div className="mt-2 text-sm text-gray-500">
                        手續費: ${transaction.fees.total.toFixed(2)} 
                        (平台費 ${transaction.fees.platform.toFixed(2)} + 支付費 ${transaction.fees.payment.toFixed(2)})
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className={`text-lg font-semibold ${
                      transaction.type === 'refund' ? 'text-green-600' : 'text-gray-900'
                    }`}>
                      {transaction.type === 'refund' ? '+' : '-'}${transaction.amount.toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-500">{transaction.currency}</div>
                  </div>
                  
                  {transaction.status === 'completed' && transaction.receiptUrl && (
                    <button
                      onClick={() => downloadReceipt(transaction._id)}
                      className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                      title="下載收據"
                    >
                      <Receipt className="h-5 w-5" />
                    </button>
                  )}
                </div>
              </div>
            </Card>
          ))}

          {!limit && totalPages > 1 && (
            <div className="mt-8">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}