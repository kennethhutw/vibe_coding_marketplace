'use client'

import { useToastHelpers } from '@/hooks/useToastHelpers'
import { Button } from '@/components/ui/button'

export function ToastExamples() {
  const {
    showSuccess,
    showError,
    showWarning,
    showInfo,
    showAuctionSuccess,
    showBidPlaced,
    showBidOutbid,
    showAuctionWon,
    showPaymentSuccess,
    showPaymentError,
    showNotificationReceived,
    showConnectionStatus,
    showMessageReceived
  } = useToastHelpers()

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Toast 通知範例</h2>
      
      {/* 基本通知 */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">基本通知</h3>
        <div className="flex gap-2 flex-wrap">
          <Button 
            onClick={() => showSuccess('操作成功完成！')}
            variant="default"
          >
            成功通知
          </Button>
          
          <Button 
            onClick={() => showError('發生錯誤，請重試')}
            variant="destructive"
          >
            錯誤通知
          </Button>
          
          <Button 
            onClick={() => showWarning('請注意這個警告')}
            variant="outline"
          >
            警告通知
          </Button>
          
          <Button 
            onClick={() => showInfo('這是一個資訊通知')}
            variant="secondary"
          >
            資訊通知
          </Button>
        </div>
      </div>

      {/* 拍賣相關通知 */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">拍賣通知</h3>
        <div className="flex gap-2 flex-wrap">
          <Button 
            onClick={() => showAuctionSuccess('拍賣創建成功')}
            className="bg-green-600 hover:bg-green-700"
          >
            拍賣成功
          </Button>
          
          <Button 
            onClick={() => showBidPlaced(1500, 'React 電商平台')}
            className="bg-blue-600 hover:bg-blue-700"
          >
            出價成功
          </Button>
          
          <Button 
            onClick={() => showBidOutbid('React 電商平台', 1600)}
            className="bg-orange-600 hover:bg-orange-700"
          >
            被超越通知
          </Button>
          
          <Button 
            onClick={() => showAuctionWon('React 電商平台', 1800)}
            className="bg-purple-600 hover:bg-purple-700"
          >
            拍賣獲勝
          </Button>
        </div>
      </div>

      {/* 付款相關通知 */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">付款通知</h3>
        <div className="flex gap-2 flex-wrap">
          <Button 
            onClick={() => showPaymentSuccess(1500)}
            className="bg-green-600 hover:bg-green-700"
          >
            付款成功
          </Button>
          
          <Button 
            onClick={() => showPaymentError('信用卡驗證失敗')}
            variant="destructive"
          >
            付款失敗
          </Button>
        </div>
      </div>

      {/* 系統通知 */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">系統通知</h3>
        <div className="flex gap-2 flex-wrap">
          <Button 
            onClick={() => showNotificationReceived('新的系統更新', '版本 2.1.0 已發布')}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            系統通知
          </Button>
          
          <Button 
            onClick={() => showMessageReceived('Alice Chen')}
            className="bg-pink-600 hover:bg-pink-700"
          >
            新訊息
          </Button>
          
          <Button 
            onClick={() => showConnectionStatus(true)}
            className="bg-green-600 hover:bg-green-700"
          >
            連接成功
          </Button>
          
          <Button 
            onClick={() => showConnectionStatus(false)}
            className="bg-yellow-600 hover:bg-yellow-700"
          >
            連接中斷
          </Button>
        </div>
      </div>

      {/* 複雜通知範例 */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">複雜通知</h3>
        <div className="flex gap-2 flex-wrap">
          <Button 
            onClick={() => showSuccess({
              title: '檔案上傳完成',
              message: '您的應用程式截圖已成功上傳，正在處理中...',
              duration: 6000
            })}
            variant="default"
          >
            檔案上傳
          </Button>
          
          <Button 
            onClick={() => showError({
              title: '網路連接錯誤',
              message: '無法連接到伺服器，請檢查您的網路連接並重試',
              duration: 8000
            })}
            variant="destructive"
          >
            網路錯誤
          </Button>
          
          <Button 
            onClick={() => showInfo({
              title: '系統維護通知',
              message: '系統將於今晚 12:00-02:00 進行維護，期間服務可能中斷',
              duration: 10000
            })}
            variant="secondary"
          >
            維護通知
          </Button>
        </div>
      </div>

      {/* 使用說明 */}
      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-semibold text-gray-800 mb-2">使用說明</h4>
        <div className="text-sm text-gray-600 space-y-2">
          <p>• <strong>基本用法</strong>: 直接傳入字串作為標題</p>
          <p>• <strong>進階用法</strong>: 傳入物件包含 title, message, duration</p>
          <p>• <strong>場景方法</strong>: 使用預設的場景方法如 showBidPlaced, showPaymentSuccess 等</p>
          <p>• <strong>自動消失</strong>: 通知會根據設定的 duration 自動消失（預設 5 秒）</p>
          <p>• <strong>手動關閉</strong>: 點擊右上角的 X 按鈕可手動關閉</p>
        </div>
      </div>
    </div>
  )
}