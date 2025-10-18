'use client';

import React from 'react';
import { AlertExamples, DismissibleAlert, ActionAlert } from '@/components/ui/alert-examples';
import { useAlerts } from '@/components/common/AlertProvider';
import { Button } from '@/components/ui/Button';

export default function TestAlertsPage() {
  const { showSuccess, showError, showWarning, showInfo, dismissAllAlerts } = useAlerts();

  const handleShowSuccess = () => {
    showSuccess('操作成功完成！', '成功', 3000);
  };

  const handleShowError = () => {
    showError('發生錯誤，請稍後再試。', '錯誤', 5000);
  };

  const handleShowWarning = () => {
    showWarning('請注意此操作的影響。', '警告', 4000);
  };

  const handleShowInfo = () => {
    showInfo('這是一個資訊提示。', '資訊', 3000);
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-8">Alert 組件測試頁面</h1>
      
      {/* 測試按鈕 */}
      <div className="mb-8 p-6 bg-gray-50 rounded-lg">
        <h2 className="text-xl font-semibold mb-4">測試全域 Alert</h2>
        <div className="flex flex-wrap gap-4 mb-4">
          <Button onClick={handleShowSuccess} variant="default">
            顯示成功提示
          </Button>
          <Button onClick={handleShowError} variant="destructive">
            顯示錯誤提示
          </Button>
          <Button onClick={handleShowWarning} variant="outline">
            顯示警告提示
          </Button>
          <Button onClick={handleShowInfo} variant="ghost">
            顯示資訊提示
          </Button>
        </div>
        <Button onClick={dismissAllAlerts} variant="outline" size="sm">
          清除所有提示
        </Button>
      </div>

      {/* 靜態 Alert 範例 */}
      <AlertExamples />

      {/* 可關閉的 Alert 範例 */}
      <div className="mt-8 space-y-4">
        <h2 className="text-2xl font-bold mb-4">可關閉的 Alert</h2>
        
        <DismissibleAlert 
          variant="success" 
          title="可關閉的成功提示"
          onDismiss={() => console.log('Success alert dismissed')}
        >
          這是一個可以關閉的成功提示訊息。
        </DismissibleAlert>

        <DismissibleAlert 
          variant="warning"
          onDismiss={() => console.log('Warning alert dismissed')}
        >
          這是一個沒有標題的警告提示。
        </DismissibleAlert>
      </div>

      {/* 帶有動作按鈕的 Alert 範例 */}
      <div className="mt-8 space-y-4">
        <h2 className="text-2xl font-bold mb-4">帶有動作按鈕的 Alert</h2>
        
        <ActionAlert
          variant="info"
          title="確認操作"
          primaryAction={{
            label: '確認',
            onClick: () => showSuccess('已確認操作')
          }}
          secondaryAction={{
            label: '取消',
            onClick: () => showInfo('已取消操作')
          }}
        >
          您確定要執行此操作嗎？此操作無法復原。
        </ActionAlert>

        <ActionAlert
          variant="destructive"
          title="刪除確認"
          primaryAction={{
            label: '刪除',
            onClick: () => showError('項目已刪除')
          }}
          secondaryAction={{
            label: '保留',
            onClick: () => showInfo('已保留項目')
          }}
        >
          您即將刪除此項目，此操作無法復原。
        </ActionAlert>
      </div>
    </div>
  );
}