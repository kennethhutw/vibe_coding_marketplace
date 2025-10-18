import React from 'react';
import { Alert, AlertTitle, AlertDescription } from './alert';
import { 
  CheckCircle, 
  AlertCircle, 
  AlertTriangle, 
  Info,
  X 
} from 'lucide-react';

// 使用範例組件
export function AlertExamples() {
  return (
    <div className="space-y-4 p-6">
      <h2 className="text-2xl font-bold mb-4">Alert 組件範例</h2>
      
      {/* Default Alert */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertTitle>預設提示</AlertTitle>
        <AlertDescription>
          這是一個預設的提示訊息，用於顯示一般資訊。
        </AlertDescription>
      </Alert>

      {/* Success Alert */}
      <Alert variant="success">
        <CheckCircle className="h-4 w-4" />
        <AlertTitle>成功</AlertTitle>
        <AlertDescription>
          操作已成功完成！您的資料已儲存。
        </AlertDescription>
      </Alert>

      {/* Warning Alert */}
      <Alert variant="warning">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>警告</AlertTitle>
        <AlertDescription>
          請注意：此操作可能會影響您的帳戶設定。
        </AlertDescription>
      </Alert>

      {/* Error/Destructive Alert */}
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>錯誤</AlertTitle>
        <AlertDescription>
          發生錯誤：無法連接到伺服器。請稍後再試。
        </AlertDescription>
      </Alert>

      {/* Info Alert */}
      <Alert variant="info">
        <Info className="h-4 w-4" />
        <AlertTitle>資訊</AlertTitle>
        <AlertDescription>
          系統將於今晚 23:00 進行維護，預計需要 2 小時。
        </AlertDescription>
      </Alert>

      {/* Alert without icon */}
      <Alert variant="success">
        <AlertTitle>無圖示提示</AlertTitle>
        <AlertDescription>
          這是一個沒有圖示的提示訊息。
        </AlertDescription>
      </Alert>

      {/* Alert with only description */}
      <Alert variant="info">
        <AlertDescription>
          這是一個只有描述文字的簡單提示。
        </AlertDescription>
      </Alert>
    </div>
  );
}

// 可關閉的 Alert 組件
interface DismissibleAlertProps {
  variant?: 'default' | 'destructive' | 'warning' | 'success' | 'info';
  title?: string;
  children: React.ReactNode;
  onDismiss?: () => void;
}

export function DismissibleAlert({ 
  variant = 'default', 
  title, 
  children, 
  onDismiss 
}: DismissibleAlertProps) {
  return (
    <Alert variant={variant} className="relative">
      {title && <AlertTitle className="pr-8">{title}</AlertTitle>}
      <AlertDescription className="pr-8">
        {children}
      </AlertDescription>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="absolute top-4 right-4 text-current hover:opacity-70 transition-opacity"
          aria-label="關閉提示"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </Alert>
  );
}

// 帶有動作按鈕的 Alert 組件
interface ActionAlertProps {
  variant?: 'default' | 'destructive' | 'warning' | 'success' | 'info';
  title: string;
  children: React.ReactNode;
  primaryAction?: {
    label: string;
    onClick: () => void;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
}

export function ActionAlert({ 
  variant = 'default', 
  title, 
  children, 
  primaryAction,
  secondaryAction 
}: ActionAlertProps) {
  return (
    <Alert variant={variant}>
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription className="mb-3">
        {children}
      </AlertDescription>
      {(primaryAction || secondaryAction) && (
        <div className="flex gap-2 mt-3">
          {primaryAction && (
            <button
              onClick={primaryAction.onClick}
              className="px-3 py-1 text-sm font-medium bg-current text-white rounded hover:opacity-90 transition-opacity"
            >
              {primaryAction.label}
            </button>
          )}
          {secondaryAction && (
            <button
              onClick={secondaryAction.onClick}
              className="px-3 py-1 text-sm font-medium border border-current rounded hover:bg-current hover:text-white transition-colors"
            >
              {secondaryAction.label}
            </button>
          )}
        </div>
      )}
    </Alert>
  );
}