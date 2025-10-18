import { useToast } from '@/components/common/Toast'

export interface ToastOptions {
  title: string
  message?: string
  duration?: number
}

export function useToastHelpers() {
  const { addToast } = useToast()

  const showSuccess = (options: ToastOptions | string) => {
    const toastData = typeof options === 'string' 
      ? { title: options, type: 'success' as const }
      : { ...options, type: 'success' as const }
    
    addToast(toastData)
  }

  const showError = (options: ToastOptions | string) => {
    const toastData = typeof options === 'string' 
      ? { title: options, type: 'error' as const }
      : { ...options, type: 'error' as const }
    
    addToast(toastData)
  }

  const showWarning = (options: ToastOptions | string) => {
    const toastData = typeof options === 'string' 
      ? { title: options, type: 'warning' as const }
      : { ...options, type: 'warning' as const }
    
    addToast(toastData)
  }

  const showInfo = (options: ToastOptions | string) => {
    const toastData = typeof options === 'string' 
      ? { title: options, type: 'info' as const }
      : { ...options, type: 'info' as const }
    
    addToast(toastData)
  }

  // 特定場景的便捷方法
  const showAuctionSuccess = (message: string) => {
    showSuccess({
      title: '拍賣操作成功',
      message,
      duration: 4000
    })
  }

  const showAuctionError = (message: string) => {
    showError({
      title: '拍賣操作失敗',
      message,
      duration: 6000
    })
  }

  const showPaymentSuccess = (amount: number) => {
    showSuccess({
      title: '付款成功',
      message: `已成功付款 $${amount.toLocaleString()}`,
      duration: 5000
    })
  }

  const showPaymentError = (message: string) => {
    showError({
      title: '付款失敗',
      message,
      duration: 8000
    })
  }

  const showNotificationReceived = (title: string, message?: string) => {
    showInfo({
      title: `🔔 ${title}`,
      message,
      duration: 4000
    })
  }

  const showConnectionStatus = (isConnected: boolean) => {
    if (isConnected) {
      showSuccess({
        title: '已連接',
        message: '實時服務連接成功',
        duration: 2000
      })
    } else {
      showWarning({
        title: '連接中斷',
        message: '正在嘗試重新連接...',
        duration: 3000
      })
    }
  }

  const showBidPlaced = (amount: number, auctionTitle: string) => {
    showSuccess({
      title: '出價成功',
      message: `已在「${auctionTitle}」出價 $${amount.toLocaleString()}`,
      duration: 4000
    })
  }

  const showBidOutbid = (auctionTitle: string, newAmount: number) => {
    showWarning({
      title: '您被超越了！',
      message: `「${auctionTitle}」有新出價 $${newAmount.toLocaleString()}`,
      duration: 6000
    })
  }

  const showAuctionWon = (auctionTitle: string, winningBid: number) => {
    showSuccess({
      title: '🎉 恭喜獲勝！',
      message: `您以 $${winningBid.toLocaleString()} 贏得了「${auctionTitle}」`,
      duration: 8000
    })
  }

  const showAuctionEnded = (auctionTitle: string) => {
    showInfo({
      title: '拍賣結束',
      message: `「${auctionTitle}」拍賣已結束`,
      duration: 4000
    })
  }

  const showMessageReceived = (senderName: string) => {
    showInfo({
      title: '💬 新訊息',
      message: `來自 ${senderName}`,
      duration: 3000
    })
  }

  const showFormValidationError = (fieldName: string) => {
    showError({
      title: '表單驗證錯誤',
      message: `請檢查「${fieldName}」欄位`,
      duration: 4000
    })
  }

  const showApiError = (operation: string, error?: string) => {
    showError({
      title: `${operation}失敗`,
      message: error || '請稍後再試或聯繫客服',
      duration: 6000
    })
  }

  const showLoadingComplete = (operation: string) => {
    showSuccess({
      title: `${operation}完成`,
      duration: 2000
    })
  }

  return {
    // 基本方法
    showSuccess,
    showError,
    showWarning,
    showInfo,
    
    // 拍賣相關
    showAuctionSuccess,
    showAuctionError,
    showBidPlaced,
    showBidOutbid,
    showAuctionWon,
    showAuctionEnded,
    
    // 付款相關
    showPaymentSuccess,
    showPaymentError,
    
    // 通知相關
    showNotificationReceived,
    showMessageReceived,
    
    // 系統狀態
    showConnectionStatus,
    
    // 表單和 API
    showFormValidationError,
    showApiError,
    showLoadingComplete
  }
}