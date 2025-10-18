# 實時通信和通知系統

## 概述

Vibe Coding Platform 的實時通信和通知系統提供了完整的即時互動功能，包括 WebSocket 連接、實時拍賣更新、用戶間訊息、系統通知和電子郵件通知。

## 系統架構

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   前端客戶端     │    │   WebSocket     │    │   通知服務      │
│                │    │   伺服器        │    │                │
│ - useSocket     │◄──►│ - SocketServer  │◄──►│ - Notification  │
│ - 實時組件      │    │ - 房間管理      │    │ - EmailService  │
│ - 通知中心      │    │ - 事件廣播      │    │ - 資料庫存儲    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 核心功能

### 0. Toast 通知系統

#### useToastHelpers (`src/hooks/useToastHelpers.ts`)
提供便捷的 Toast 通知方法：

```typescript
const {
  showSuccess,
  showError,
  showWarning,
  showInfo,
  showBidPlaced,
  showAuctionWon,
  showPaymentSuccess,
  showConnectionStatus
} = useToastHelpers()

// 基本用法
showSuccess('操作成功！')
showError('發生錯誤')

// 進階用法
showSuccess({
  title: '上傳完成',
  message: '檔案已成功上傳並處理',
  duration: 6000
})

// 場景方法
showBidPlaced(1500, 'React 電商平台')
showAuctionWon('React 電商平台', 1800)
```

#### Toast Provider (`src/components/common/Toast.tsx`)
- **自動消失**: 根據設定時間自動關閉
- **手動關閉**: 點擊 X 按鈕關閉
- **多種類型**: 成功、錯誤、警告、資訊
- **動畫效果**: 滑入滑出動畫
- **響應式設計**: 適配各種螢幕尺寸

### 1. WebSocket 連接管理

#### SocketServer (`src/lib/socket-server.ts`)
- **用戶認證**: 基於 session token 的用戶驗證
- **房間管理**: 支援拍賣房間、用戶儀表板等
- **事件處理**: 處理連接、斷線、訊息傳送等事件
- **廣播功能**: 向特定房間或用戶廣播訊息

```typescript
// 初始化 WebSocket 伺服器
const io = SocketServer.initialize(server)

// 廣播拍賣更新
SocketServer.broadcastAuctionUpdate({
  auctionId: 'auction-123',
  type: 'bid_placed',
  data: { amount: 1500, bidder: 'user-456' },
  timestamp: new Date()
})
```

#### useSocket Hook (`src/hooks/useSocket.ts`)
客戶端 WebSocket 連接管理：

```typescript
const {
  isConnected,
  unreadNotifications,
  joinAuction,
  leaveAuction,
  sendMessage,
  subscribeToAuctionUpdates
} = useSocket()
```

### 2. 實時拍賣系統

#### RealTimeAuctionCard (`src/components/features/auctions/RealTimeAuctionCard.tsx`)
- **即時出價更新**: 自動顯示新的出價
- **倒數計時器**: 實時顯示剩餘時間
- **參與者統計**: 顯示觀看人數和出價次數
- **連接狀態**: 顯示 WebSocket 連接狀態

```typescript
<RealTimeAuctionCard 
  auction={auctionData}
  onBidPlaced={async (auctionId, amount) => {
    // 處理出價邏輯
  }}
  showBidForm={true}
/>
```

### 3. 即時訊息系統

#### MessageCenter (`src/components/features/messaging/MessageCenter.tsx`)
- **私人訊息**: 用戶間一對一聊天
- **打字指示器**: 顯示對方正在輸入
- **訊息狀態**: 已讀/未讀狀態管理
- **對話列表**: 顯示所有對話和未讀數量

```typescript
<MessageCenter 
  initialConversations={conversations}
  selectedUserId="user-123"
/>
```

### 4. 通知系統

#### NotificationCenter (`src/components/features/notifications/NotificationCenter.tsx`)
- **多類型通知**: 拍賣、付款、系統通知等
- **優先級處理**: 高、中、低優先級
- **篩選功能**: 按類型和狀態篩選
- **批量操作**: 全部標為已讀

```typescript
<NotificationCenter 
  initialNotifications={notifications}
  onNotificationClick={(notification) => {
    // 處理通知點擊
  }}
/>
```

#### NotificationService (`src/lib/notification-service.ts`)
統一的通知發送服務：

```typescript
await NotificationService.sendNotification({
  userId: 'user-123',
  type: 'auction_won',
  title: '恭喜！您贏得了拍賣',
  message: '您以 $1500 贏得了拍賣',
  actionUrl: '/auctions/123',
  sendEmail: true
})
```

### 5. 電子郵件通知

#### EmailService (`src/lib/email-service.ts`)
- **多種模板**: 拍賣獲勝、被超越、歡迎信等
- **HTML/文字格式**: 支援富文本和純文字
- **自動發送**: 整合到通知系統中
- **SMTP 配置**: 支援各種郵件服務商

```typescript
// 發送拍賣獲勝郵件
await EmailService.sendAuctionWonEmail(
  'user@example.com',
  'React 電商平台',
  1500,
  '/auctions/123'
)
```

## API 端點

### 通知 API

#### GET `/api/notifications`
獲取用戶通知列表

**參數:**
- `page`: 頁碼 (預設: 1)
- `limit`: 每頁數量 (預設: 20)
- `type`: 通知類型篩選
- `unread`: 只顯示未讀 (true/false)

**回應:**
```json
{
  "success": true,
  "notifications": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 50,
    "pages": 3
  },
  "unreadCount": 5
}
```

#### POST `/api/notifications/mark-read`
標記通知為已讀

**請求體:**
```json
{
  "notificationIds": ["id1", "id2", "id3"]
}
```

### WebSocket API

#### POST `/api/socket`
WebSocket 相關 API 操作

**請求體:**
```json
{
  "action": "broadcast_auction_update",
  "data": {
    "auctionId": "auction-123",
    "type": "bid_placed",
    "data": { "amount": 1500 }
  }
}
```

## 資料模型

### Notification Model
```typescript
interface NotificationDocument {
  user: ObjectId
  type: 'auction_outbid' | 'auction_won' | 'auction_ended' | 'payment_success' | 'system' | 'message'
  title: string
  message: string
  isRead: boolean
  priority: 'low' | 'medium' | 'high'
  actionUrl?: string
  actionLabel?: string
  relatedItem?: {
    _id: ObjectId
    title: string
    type: 'auction' | 'app' | 'user'
    image?: string
  }
  createdAt: Date
  updatedAt: Date
}
```

## 環境配置

### 環境變數
```env
# SMTP 郵件配置
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@vibecodingplatform.com

# WebSocket 配置
NEXTAUTH_URL=http://localhost:3003
```

### 依賴套件
```json
{
  "socket.io": "^4.8.1",
  "socket.io-client": "^4.8.1",
  "nodemailer": "^6.10.1",
  "@types/nodemailer": "^6.4.14"
}
```

## 使用方式

### 1. 設置實時通信提供者

```typescript
// app/layout.tsx 或相關頁面
import { RealTimeCommunicationProvider } from '@/components/providers/RealTimeCommunicationProvider'

export default function Layout({ children }) {
  return (
    <RealTimeCommunicationProvider>
      {children}
    </RealTimeCommunicationProvider>
  )
}
```

### 2. 使用實時拍賣組件

```typescript
import { RealTimeAuctionCard } from '@/components/features/auctions/RealTimeAuctionCard'

function AuctionPage({ auction }) {
  return (
    <RealTimeAuctionCard 
      auction={auction}
      onBidPlaced={handleBidPlaced}
    />
  )
}
```

### 3. 整合通知中心

```typescript
import { NotificationCenter } from '@/components/features/notifications/NotificationCenter'

function Header() {
  return (
    <div className="header">
      <NotificationCenter />
    </div>
  )
}
```

### 4. 發送自定義通知

```typescript
import { NotificationService } from '@/lib/notification-service'

// 在 API 路由或伺服器端代碼中
await NotificationService.sendNotification({
  userId: userId,
  type: 'system',
  title: '系統維護通知',
  message: '系統將於今晚 12:00 進行維護',
  priority: 'high',
  sendEmail: true
})
```

## 測試

### 測試頁面
- 訪問 `/test-realtime` 查看實時通信系統的演示頁面
- 訪問 `/test-toast` 查看 Toast 通知系統的演示頁面

功能包括：
- WebSocket 連接狀態
- 實時拍賣演示
- 即時訊息功能
- 通知中心演示
- Toast 通知範例

### 測試腳本
```bash
# 運行實時系統測試
npx tsx src/scripts/test-realtime-system.ts
```

## 性能優化

### 1. 連接管理
- 自動重連機制
- 連接池管理
- 心跳檢測

### 2. 訊息優化
- 訊息去重
- 批量處理
- 壓縮傳輸

### 3. 通知優化
- 通知合併
- 優先級排序
- 自動清理過期通知

## 安全考量

### 1. 認證授權
- JWT token 驗證
- 房間權限檢查
- 用戶身份驗證

### 2. 資料驗證
- 輸入參數驗證
- XSS 防護
- CSRF 保護

### 3. 速率限制
- 訊息發送頻率限制
- 連接數量限制
- API 調用限制

## 故障排除

### 常見問題

1. **WebSocket 連接失敗**
   - 檢查 CORS 設定
   - 確認伺服器端口配置
   - 檢查防火牆設定

2. **郵件發送失敗**
   - 驗證 SMTP 配置
   - 檢查郵件服務商設定
   - 確認應用程式密碼

3. **通知不顯示**
   - 檢查用戶權限
   - 確認資料庫連接
   - 檢查前端訂閱狀態

### 日誌監控
- WebSocket 連接日誌
- 通知發送日誌
- 錯誤追蹤日誌

## 未來擴展

### 計劃功能
- [ ] 推送通知 (PWA)
- [ ] 語音/視頻通話
- [ ] 檔案分享
- [ ] 群組聊天
- [ ] 通知模板編輯器

### 技術改進
- [ ] Redis 快取優化
- [ ] 微服務架構
- [ ] 負載均衡
- [ ] 監控儀表板

---

## 總結

實時通信和通知系統為 Vibe Coding Platform 提供了完整的即時互動能力，支援拍賣實時更新、用戶間通信、多樣化通知和郵件服務。系統採用模組化設計，易於維護和擴展，為用戶提供了流暢的實時體驗。