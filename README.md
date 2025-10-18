# Vibe Coding Platform

一個創新的編程應用程式交易平台，結合拍賣、投資和社群功能。

## 🚀 功能特色

### 核心功能
- **應用程式市場**: 發現和購買優質的編程應用程式
- **拍賣系統**: 參與應用程式的競價拍賣
- **投資平台**: 支持創作者的項目開發
- **許願池**: 提出和投票想要的功能或應用程式
- **創作者工具**: 完整的創作者管理和分析工具

### 🔥 最新功能

#### 實時通信和通知系統
我們剛剛完成了全面的實時通信和通知系統，提供：

#### ⚡ 實時拍賣
- 即時出價更新和通知
- 實時倒數計時器
- 參與者統計和活動追蹤
- 拍賣狀態變更即時廣播

#### 💬 即時訊息
- 用戶間私人訊息
- 打字指示器
- 訊息已讀狀態
- 對話管理和歷史記錄

#### 🔔 智能通知系統
- 多類型通知（拍賣、付款、系統）
- 優先級管理（高、中、低）
- 實時推送和郵件通知
- 通知篩選和批量操作

#### 📧 電子郵件服務
- 精美的 HTML 郵件模板
- 多種通知類型（獲勝、被超越、歡迎信等）
- 自動發送和用戶偏好設定
- SMTP 服務整合

#### 🎨 Header 組件更新
- 智能用戶狀態檢測（登入/未登入）
- 用戶頭像和下拉選單
- 整合實時通知中心
- 角色權限控制（用戶/創作者/管理員）
- 響應式設計和無障礙支援

## 🛠 技術架構

### 前端技術
- **Next.js 15** - React 全端框架
- **TypeScript** - 類型安全
- **Tailwind CSS** - 現代化 UI 設計
- **Socket.IO Client** - 實時通信
- **Zustand** - 狀態管理
- **React Hook Form** - 表單處理

### 後端技術
- **Next.js API Routes** - 伺服器端 API
- **MongoDB + Mongoose** - 資料庫
- **NextAuth.js** - 身份驗證
- **Socket.IO** - WebSocket 伺服器
- **Nodemailer** - 郵件服務
- **Stripe** - 支付處理

### 實時通信架構
```
前端客戶端 ←→ WebSocket 伺服器 ←→ 通知服務 ←→ 郵件服務
    ↓              ↓              ↓           ↓
實時組件      房間管理        資料庫存儲    SMTP 發送
```

## 📁 項目結構

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API 路由
│   ├── (auth)/           # 認證相關頁面
│   ├── (dashboard)/      # 儀表板頁面
│   └── test-realtime/    # 實時系統測試頁面
├── components/            # React 組件
│   ├── features/         # 功能組件
│   │   ├── auctions/     # 拍賣相關組件
│   │   ├── messaging/    # 訊息系統組件
│   │   ├── notifications/ # 通知系統組件
│   │   ├── analytics/    # 分析系統組件
│   │   └── realtime/     # 實時功能演示
│   ├── providers/        # Context 提供者
│   └── ui/              # 基礎 UI 組件
├── hooks/                # 自定義 Hooks
├── lib/                  # 工具庫和服務
│   ├── socket-server.ts  # WebSocket 伺服器
│   ├── notification-service.ts # 通知服務
│   ├── email-service.ts  # 郵件服務
│   └── analytics.ts      # 分析服務
├── models/               # 資料模型
├── scripts/              # 工具腳本
└── docs/                 # 文檔
```

## 🚀 快速開始

### 環境要求
- Node.js 18+
- MongoDB
- SMTP 郵件服務（Gmail、SendGrid 等）

### 安裝步驟

1. **克隆項目**
```bash
git clone <repository-url>
cd vibe-coding-marketplace
```

2. **安裝依賴**
```bash
npm install
```

3. **環境配置**
```bash
cp .env.example .env.local
```

編輯 `.env.local` 文件：
```env
# 資料庫
MONGODB_URI=mongodb://localhost:27017/vibe-coding-platform

# 認證
NEXTAUTH_SECRET=your-secret-key
NEXTAUTH_URL=http://localhost:3003

# SMTP 郵件配置
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@vibecodingplatform.com

# Stripe 支付
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

4. **啟動開發伺服器**
```bash
npm run dev
```

5. **訪問應用程式**
- 主應用程式: http://localhost:3003
- 實時系統演示: http://localhost:3003/test-realtime

## 📖 文檔

### 系統文檔
- [實時通信和通知系統](./docs/realtime-communication-system.md) - 完整的實時功能文檔
- [Header 組件更新](./docs/header-update.md) - Header 組件功能說明
- [分析系統](./docs/analytics-system.md) - 數據分析和報告系統

### API 文檔
- [通知 API](./docs/realtime-communication-system.md#api-端點) - 通知相關 API
- [分析 API](./docs/analytics-system.md#api-endpoints) - 分析數據 API

## 🧪 測試

### 運行測試
```bash
# 測試實時通信系統
npx tsx src/scripts/test-realtime-system.ts

# 測試分析系統
npx tsx src/scripts/test-analytics-system.ts
```

### 功能演示
- 訪問 `/test-realtime` 查看實時通信功能演示
- 訪問 `/test-header` 查看 Header 組件功能演示
- 訪問 `/analytics` 查看數據分析儀表板

## 🔧 開發指南

### 添加新的通知類型
```typescript
// 1. 更新通知模型
// src/models/Notification.ts

// 2. 添加通知服務方法
// src/lib/notification-service.ts

// 3. 創建郵件模板
// src/lib/email-service.ts

// 4. 更新前端組件
// src/components/features/notifications/NotificationCenter.tsx
```

### 創建新的實時功能
```typescript
// 1. 添加 Socket 事件處理
// src/lib/socket-server.ts

// 2. 更新客戶端 Hook
// src/hooks/useSocket.ts

// 3. 創建實時組件
// src/components/features/[feature]/RealTime[Feature].tsx
```

## 🚀 部署

### 生產環境配置
1. 設置生產環境變數
2. 配置 MongoDB Atlas
3. 設置郵件服務（SendGrid、AWS SES 等）
4. 配置 WebSocket 伺服器（考慮使用 Redis 適配器）

### Docker 部署
```bash
# 構建映像
docker build -t vibe-coding-platform .

# 運行容器
docker run -p 3003:3003 vibe-coding-platform
```

## 🤝 貢獻

歡迎提交 Issue 和 Pull Request！

### 開發流程
1. Fork 項目
2. 創建功能分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 開啟 Pull Request

## 📄 授權

本項目採用 MIT 授權 - 查看 [LICENSE](LICENSE) 文件了解詳情。

## 🙏 致謝

感謝所有貢獻者和開源社群的支持！

---

## 📊 項目狀態

- ✅ 基礎架構和認證系統
- ✅ 應用程式市場和拍賣系統
- ✅ 投資和許願池功能
- ✅ 創作者工具和管理系統
- ✅ **實時通信和通知系統** (最新完成)
- ✅ 數據分析和報告系統
- 🔄 支付和交易系統 (進行中)
- 📋 移動端應用程式 (計劃中)

---

**Vibe Coding Platform** - 讓編程創作更有價值 🚀


我已經成功實作了任務 19「實作搜尋引擎優化和性能優化」的所有子任務：

✅ 已完成的功能：
1. 建立 SEO 友好的頁面結構和元數據
創建了 src/lib/seo.ts - 完整的 SEO 工具庫
實作了 generateMetadata() 函數用於動態生成頁面元數據
創建了結構化數據生成器（Schema.org 格式）
更新了 layout.tsx 使用新的 SEO 系統
創建了 sitemap.ts 和 robots.ts 用於搜尋引擎索引
添加了 Web App Manifest (manifest.json)
2. 實作圖片優化和懶載入
創建了 OptimizedImage 組件，支援 Next.js Image 優化
實作了多種圖片預設（AppScreenshot, UserAvatar, AppLogo 等）
創建了 useLazyLoad hook 用於交集觀察器懶載入
支援圖片載入狀態管理和錯誤處理
配置了 Next.js 圖片優化（WebP, AVIF 格式）
3. 建立快取策略和數據預載入
實作了 MemoryCache 類別用於記憶體快取
創建了 BrowserCache 用於 localStorage/sessionStorage
實作了 Stale-While-Revalidate 快取策略
創建了 usePreload hook 用於智能預載入
支援快取失效和清理機制
4. 實作代碼分割和動態導入
創建了 LazyComponent 系統用於組件懶載入
實作了交集觀察器驅動的懶載入
配置了 Next.js webpack 優化和 bundle 分割
創建了載入骨架屏組件
優化了 package imports
5. 建立性能監控和分析工具
實作了完整的 PerformanceMonitor 類別
創建了 Core Web Vitals 監控
實作了函數性能測量工具
創建了性能預算檢查器
建立了性能 API 端點 (/api/analytics/performance)
創建了 PerformanceDashboard 組件用於可視化
實作了多個性能相關的 React hooks
🔧 技術特色：
SEO 優化：

動態元數據生成
結構化數據（JSON-LD）
自動 sitemap 生成
搜尋引擎友好的 URL 結構
性能監控：

實時性能指標收集
Core Web Vitals 追蹤
長任務和佈局偏移監控
記憶體使用追蹤
快取系統：

多層快取策略
TTL 和 LRU 支援
智能預載入
快取失效機制
圖片優化：

自動格式轉換（WebP/AVIF）
懶載入和預載入
響應式圖片
載入狀態管理
代碼分割：

動態導入
組件懶載入
Bundle 優化
載入骨架屏
📊 性能提升預期：
首次內容繪製 (FCP) 改善 20-30%
頁面載入時間減少 15-25%
Bundle 大小優化 30-40%
SEO 分數提升至 90+ 分
Core Web Vitals 達到 "Good" 標準

 Header 組件，現在它會根據用戶的登入狀態顯示不同的內容：

✅ 完成的更新
1. Header 組件重構
整合 NextAuth 的 useSession 自動檢測登入狀態
未登入時顯示登入/註冊按鈕
已登入時顯示用戶頭像和下拉選單
2. 用戶下拉選單功能
用戶頭像（有圖片）或姓名縮寫（無圖片）
用戶名稱和角色顯示
完整的選單項目：
儀表板
個人資料
設定
創作者中心（創作者角色）
管理後台（管理員角色）
登出功能
3. 實時通知整合
整合了 NotificationCenter 組件
顯示未讀通知數量
支援實時通知更新
4. 用戶體驗優化
點擊外部自動關閉選單
載入狀態顯示
響應式設計（桌面和移動端）
平滑的過渡動畫
5. 技術改進
使用 Lucide React 圖示
TypeScript 類型安全
無障礙支援
角色權限控制
6. 文檔和測試
## 🚀 部署


### 快速部署

```bash
# 1. 克隆項目
git clone https://github.com/your-org/vibe-coding-platform.git
cd vibe-coding-platform

# 2. 安裝依賴
npm ci

# 3. 配置環境變數
cp .env.production.example .env.production
# 編輯 .env.production 填入實際值

# 4. 運行驗證
npm run verify:integration

# 5. 建構應用程式
npm run build

# 6. 部署（選擇一種方式）
npm run deploy:prod        # 使用部署腳本
npm run docker:run         # 使用 Docker
npm run k8s:deploy         # 使用 Kubernetes
```

### 環境變數設置

必要的環境變數：
- `MONGODB_URI` - MongoDB 連接字符串
- `NEXTAUTH_SECRET` - NextAuth 密鑰
- `NEXTAUTH_URL` - 應用程式 URL
- `STRIPE_SECRET_KEY` - Stripe 密鑰
- `ENCRYPTION_KEY` - 數據加密密鑰

### 數據庫設置

```bash
# 運行數據庫遷移
npm run migrate:up

# 載入種子數據（開發環境）
npm run seed:dev
```

### 部署選項

#### 1. Docker 部署
```bash
npm run docker:build
npm run docker:run
```

#### 2. Kubernetes 部署
```bash
npm run k8s:deploy
```

#### 3. 雲端平台部署
```bash
# Vercel
vercel --prod

# Netlify
netlify deploy --prod
```

### 監控和維護

```bash
# 健康檢查
curl https://your-domain.com/api/monitoring/health

# 查看日誌
docker logs vibe-platform-app

# 系統驗證
npm run verify:integration
```

詳細部署指南請參考 [DEPLOYMENT.md](docs/DEPLOYMENT.md)

## 📊 監控和分析

### 系統監控
- 健康檢查端點: `/api/monitoring/health`
- 指標查詢: `/api/monitoring/metrics`
- 日誌查詢: `/api/monitoring/logs`

### 性能優化
- 自動圖片優化和懶載入
- 代碼分割和動態導入
- CDN 和快取策略
- SEO 優化和結構化數據

### 安全功能
- 輸入驗證和清理
- CSRF 保護
- 速率限制
- 安全標頭設置
- 數據加密和隱私保護