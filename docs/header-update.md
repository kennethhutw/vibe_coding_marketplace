# Header 組件更新

## 更新內容

Header 組件已經更新，現在會根據用戶的登入狀態顯示不同的內容：

### 未登入狀態
- 顯示「登入」和「註冊」按鈕
- 保持原有的導航功能

### 已登入狀態
- 顯示用戶頭像（如果有的話）或用戶名稱縮寫
- 顯示用戶名稱和角色
- 整合實時通知中心
- 用戶下拉選單包含：
  - 儀表板
  - 個人資料
  - 設定
  - 創作者中心（僅創作者角色）
  - 管理後台（僅管理員角色）
  - 登出

## 主要功能

### 1. 自動用戶狀態檢測
使用 NextAuth 的 `useSession` Hook 自動檢測用戶登入狀態

### 2. 實時通知整合
- 整合了 `NotificationCenter` 組件
- 顯示未讀通知數量
- 支援實時通知更新

### 3. 響應式設計
- 桌面端：完整的導航和用戶選單
- 移動端：收合式選單，包含所有功能

### 4. 用戶體驗優化
- 點擊外部自動關閉下拉選單
- 載入狀態顯示
- 平滑的過渡動畫

## 技術實作

### 依賴項目
```typescript
import { useSession, signOut } from 'next-auth/react'
import { NotificationCenter } from '@/components/features/notifications/NotificationCenter'
```

### 主要狀態管理
```typescript
const { data: session, status } = useSession()
const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
```

### 用戶頭像生成
- 如果用戶有頭像，顯示頭像圖片
- 如果沒有頭像，顯示用戶名稱縮寫的圓形背景

### 角色權限控制
根據用戶角色顯示不同的選單項目：
- `user`: 基本功能
- `creator`: 額外顯示創作者中心
- `admin`: 額外顯示管理後台

## 使用方式

### 基本使用
```tsx
import { Header } from '@/components/layout/Header'

function Layout() {
  return (
    <div>
      <Header />
      {/* 其他內容 */}
    </div>
  )
}
```

### 自定義選項
```tsx
<Header 
  showSearch={true}        // 顯示搜尋功能
  showNotifications={true} // 顯示通知中心
/>
```

## 測試

訪問 `/test-header` 頁面查看 Header 組件的完整功能演示。

## 注意事項

1. **實時通信**: Header 需要在 `RealTimeCommunicationProvider` 內使用才能正常顯示通知
2. **認證狀態**: 使用 NextAuth 管理用戶認證狀態
3. **響應式**: 在不同螢幕尺寸下會有不同的顯示方式
4. **無障礙**: 支援鍵盤導航和螢幕閱讀器

## 相關文件

- [實時通信系統](./realtime-communication-system.md)
- [通知中心組件](./realtime-communication-system.md#通知系統)
- [用戶認證系統](./authentication-system.md)