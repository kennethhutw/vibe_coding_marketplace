'use client'

import { useToastHelpers } from '@/hooks/useToastHelpers'
import { Button } from '@/components/ui/button'

export function AuthToastTest() {
  const { showSuccess, showError, showFormValidationError } = useToastHelpers()

  return (
    <div className="p-4 space-y-4">
      <h3 className="text-lg font-semibold">Auth Toast 測試</h3>
      <div className="flex gap-2">
        <Button 
          onClick={() => showSuccess('登入成功！')}
          variant="default"
        >
          測試成功通知
        </Button>
        
        <Button 
          onClick={() => showError('登入失敗，請檢查您的憑證')}
          variant="destructive"
        >
          測試錯誤通知
        </Button>
        
        <Button 
          onClick={() => showFormValidationError('密碼')}
          variant="outline"
        >
          測試表單驗證錯誤
        </Button>
      </div>
    </div>
  )
}