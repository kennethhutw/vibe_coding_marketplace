# Alert 組件使用說明

Alert 組件是一個靈活的提示訊息組件，支援多種樣式和用法。

## 基本用法

```tsx
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Info } from 'lucide-react';

function MyComponent() {
  return (
    <Alert>
      <Info className="h-4 w-4" />
      <AlertTitle>提示標題</AlertTitle>
      <AlertDescription>
        這是提示的詳細內容。
      </AlertDescription>
    </Alert>
  );
}
```

## 變體 (Variants)

Alert 組件支援以下變體：

- `default` - 預設樣式
- `success` - 成功提示（綠色）
- `warning` - 警告提示（黃色）
- `destructive` - 錯誤提示（紅色）
- `info` - 資訊提示（藍色）

```tsx
<Alert variant="success">
  <CheckCircle className="h-4 w-4" />
  <AlertTitle>成功</AlertTitle>
  <AlertDescription>操作已成功完成！</AlertDescription>
</Alert>

<Alert variant="warning">
  <AlertTriangle className="h-4 w-4" />
  <AlertTitle>警告</AlertTitle>
  <AlertDescription>請注意此操作的影響。</AlertDescription>
</Alert>

<Alert variant="destructive">
  <AlertCircle className="h-4 w-4" />
  <AlertTitle>錯誤</AlertTitle>
  <AlertDescription>發生錯誤，請稍後再試。</AlertDescription>
</Alert>
```

## 全域 Alert 系統

使用 `useAlerts` hook 來顯示全域提示：

```tsx
import { useAlerts } from '@/components/common/AlertProvider';

function MyComponent() {
  const { showSuccess, showError, showWarning, showInfo } = useAlerts();

  const handleSuccess = () => {
    showSuccess('操作成功！', '成功', 3000); // message, title, duration
  };

  const handleError = () => {
    showError('發生錯誤！', '錯誤'); // 不指定 duration 則使用預設值 5000ms
  };

  return (
    <div>
      <button onClick={handleSuccess}>顯示成功提示</button>
      <button onClick={handleError}>顯示錯誤提示</button>
    </div>
  );
}
```

## 可關閉的 Alert

```tsx
import { DismissibleAlert } from '@/components/ui/alert-examples';

function MyComponent() {
  return (
    <DismissibleAlert 
      variant="info" 
      title="可關閉提示"
      onDismiss={() => console.log('Alert dismissed')}
    >
      這是一個可以關閉的提示訊息。
    </DismissibleAlert>
  );
}
```

## 帶有動作按鈕的 Alert

```tsx
import { ActionAlert } from '@/components/ui/alert-examples';

function MyComponent() {
  return (
    <ActionAlert
      variant="warning"
      title="確認操作"
      primaryAction={{
        label: '確認',
        onClick: () => console.log('Confirmed')
      }}
      secondaryAction={{
        label: '取消',
        onClick: () => console.log('Cancelled')
      }}
    >
      您確定要執行此操作嗎？
    </ActionAlert>
  );
}
```

## 自訂樣式

Alert 組件支援自訂 className：

```tsx
<Alert className="my-custom-class border-2 border-purple-500">
  <AlertTitle>自訂樣式</AlertTitle>
  <AlertDescription>這是一個自訂樣式的 Alert。</AlertDescription>
</Alert>
```

## 無障礙設計

Alert 組件已內建無障礙支援：

- 使用 `role="alert"` 屬性
- 支援鍵盤導航
- 適當的顏色對比度
- 螢幕閱讀器友好

## API 參考

### Alert Props

| 屬性 | 類型 | 預設值 | 說明 |
|------|------|--------|------|
| variant | 'default' \| 'success' \| 'warning' \| 'destructive' \| 'info' | 'default' | Alert 的樣式變體 |
| className | string | - | 自訂 CSS 類名 |

### AlertTitle Props

| 屬性 | 類型 | 預設值 | 說明 |
|------|------|--------|------|
| className | string | - | 自訂 CSS 類名 |

### AlertDescription Props

| 屬性 | 類型 | 預設值 | 說明 |
|------|------|--------|------|
| className | string | - | 自訂 CSS 類名 |

### useAlerts Hook

返回以下方法：

- `showAlert(alert)` - 顯示自訂 Alert
- `showSuccess(message, title?, duration?)` - 顯示成功提示
- `showError(message, title?, duration?)` - 顯示錯誤提示
- `showWarning(message, title?, duration?)` - 顯示警告提示
- `showInfo(message, title?, duration?)` - 顯示資訊提示
- `dismissAlert(id)` - 關閉指定 Alert
- `dismissAllAlerts()` - 關閉所有 Alert