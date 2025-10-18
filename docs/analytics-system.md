# 數據分析和統計系統

## 概述

Vibe Coding Platform 的數據分析和統計系統提供全面的數據收集、分析和可視化功能，幫助管理員和創作者了解平台表現和用戶行為。

## 功能特性

### 1. 應用程式使用統計收集
- **瀏覽量追蹤**: 記錄每個應用程式的頁面瀏覽次數
- **下載量統計**: 追蹤應用程式的下載行為
- **用戶參與度**: 計算平均會話時間、跳出率和轉換率
- **趨勢分析**: 提供時間序列數據分析

### 2. 創作者活躍度分析
- **作品發布統計**: 追蹤創作者發布的應用程式數量
- **拍賣活動**: 記錄創作者創建的拍賣數量
- **收益統計**: 計算創作者的總收益
- **社區互動**: 追蹤創作者的社區參與度
- **評分追蹤**: 監控創作者的平均評分變化

### 3. 社區參與度數據追蹤
- **用戶活躍度**: 統計總用戶數和活躍用戶數
- **新用戶註冊**: 追蹤新用戶註冊趨勢
- **平台活動**: 記錄拍賣、投資、評價等活動
- **參與率計算**: 計算社區整體參與度

### 4. 可視化圖表和趨勢分析
- **多種圖表類型**: 支援線圖、柱狀圖、面積圖、餅圖
- **互動式圖表**: 使用 Recharts 提供豐富的互動體驗
- **響應式設計**: 適配各種設備尺寸
- **實時更新**: 支援數據的實時刷新

### 5. 自動化報告生成功能
- **定期報告**: 支援每日、每週、每月自動報告
- **自定義報告**: 允許管理員創建自定義日期範圍的報告
- **洞察生成**: 自動分析數據並生成業務洞察
- **報告下載**: 支援 JSON 格式的報告下載

## 技術架構

### 數據模型

#### 1. AppUsageStats (應用程式使用統計)
```typescript
interface IAppUsageStats {
  appId: ObjectId;           // 應用程式ID
  date: Date;                // 統計日期
  views: number;             // 瀏覽量
  downloads: number;         // 下載量
  uniqueVisitors: number;    // 獨立訪客數
  averageSessionTime: number; // 平均會話時間
  bounceRate: number;        // 跳出率
  conversionRate: number;    // 轉換率
}
```

#### 2. CreatorActivityStats (創作者活躍度統計)
```typescript
interface ICreatorActivityStats {
  creatorId: ObjectId;       // 創作者ID
  date: Date;                // 統計日期
  appsPublished: number;     // 發布的應用程式數
  auctionsCreated: number;   // 創建的拍賣數
  totalViews: number;        // 總瀏覽量
  totalDownloads: number;    // 總下載量
  totalEarnings: number;     // 總收益
  communityInteractions: number; // 社區互動數
  responseTime: number;      // 平均回應時間
  rating: number;            // 評分
}
```

#### 3. CommunityEngagementStats (社區參與度統計)
```typescript
interface ICommunityEngagementStats {
  date: Date;                // 統計日期
  totalUsers: number;        // 總用戶數
  activeUsers: number;       // 活躍用戶數
  newRegistrations: number;  // 新註冊用戶數
  totalApps: number;         // 總應用程式數
  newApps: number;           // 新應用程式數
  totalAuctions: number;     // 總拍賣數
  activeAuctions: number;    // 活躍拍賣數
  totalBids: number;         // 總競標數
  totalInvestments: number;  // 總投資數
  averageRating: number;     // 平均評分
}
```

#### 4. UserBehaviorTrack (用戶行為追蹤)
```typescript
interface IUserBehaviorTrack {
  userId?: ObjectId;         // 用戶ID (可選)
  sessionId: string;         // 會話ID
  action: string;            // 行為類型
  page: string;              // 頁面路徑
  appId?: ObjectId;          // 相關應用程式ID
  auctionId?: ObjectId;      // 相關拍賣ID
  metadata?: Record<string, any>; // 額外數據
  timestamp: Date;           // 時間戳
  userAgent?: string;        // 用戶代理
  ipAddress?: string;        // IP地址
}
```

### API 端點

#### 1. 數據追蹤 API
- `POST /api/analytics/track` - 追蹤用戶行為
- `PUT /api/analytics/track` - 批量更新統計數據

#### 2. 數據查詢 API
- `GET /api/analytics` - 獲取分析數據
- `GET /api/analytics?type=creator&creatorId=xxx` - 獲取創作者數據

#### 3. 報告管理 API
- `GET /api/analytics/reports` - 獲取報告列表
- `POST /api/analytics/reports` - 生成新報告

#### 4. 管理員 API
- `POST /api/admin/analytics/update` - 手動觸發統計更新

### 組件架構

#### 1. AnalyticsDashboard
主要的分析儀表板組件，提供：
- 多標籤頁導航 (總覽、應用程式、創作者、社區、報告)
- 關鍵指標卡片顯示
- 趨勢圖表展示
- 熱門內容排行

#### 2. StatsCard
統計卡片組件，顯示：
- 數值和標題
- 趨勢指示器
- 彩色圖標
- 對比數據

#### 3. ChartContainer
圖表容器組件，支援：
- 多種圖表類型 (線圖、柱狀圖、面積圖、餅圖)
- 自定義顏色主題
- 響應式設計
- 互動式工具提示

#### 4. DateRangePicker
日期範圍選擇器，提供：
- 預設時間範圍 (7天、30天、90天等)
- 自定義日期選擇
- 快速選擇選項

#### 5. ReportGenerator
報告生成器，支援：
- 標準報告類型 (每日、每週、每月)
- 自定義報告創建
- 報告歷史查看
- 報告下載功能

## 使用指南

### 管理員使用

1. **訪問分析儀表板**
   ```
   /admin/analytics
   ```

2. **查看關鍵指標**
   - 總瀏覽量、下載量
   - 活躍用戶數
   - 社區參與度

3. **生成報告**
   - 選擇報告類型
   - 設定日期範圍
   - 下載報告數據

4. **手動更新統計**
   ```javascript
   // 觸發每日更新
   fetch('/api/admin/analytics/update', {
     method: 'POST',
     body: JSON.stringify({ type: 'daily' })
   });
   ```

### 創作者使用

1. **訪問創作者分析**
   ```
   /creator/analytics
   ```

2. **查看個人數據**
   - 作品表現統計
   - 收益趨勢
   - 用戶互動數據

### 開發者集成

1. **使用 Analytics Hook**
   ```typescript
   import { useAnalytics } from '@/hooks/useAnalytics';
   
   function MyComponent() {
     const { trackAppView, trackAppDownload } = useAnalytics();
     
     const handleAppView = (appId: string) => {
       trackAppView(appId, 'App Title');
     };
     
     return <div>...</div>;
   }
   ```

2. **自動頁面追蹤**
   ```typescript
   import { AnalyticsProvider } from '@/components/providers/AnalyticsProvider';
   
   function App({ children }) {
     return (
       <AnalyticsProvider>
         {children}
       </AnalyticsProvider>
     );
   }
   ```

## 自動化任務

### 定時任務調度

系統包含自動化的定時任務：

1. **每日統計更新** (凌晨 2:00)
   - 更新所有應用程式使用統計
   - 更新創作者活躍度統計
   - 更新社區參與度統計

2. **週報告生成** (週一凌晨 3:00)
   - 自動生成週報告
   - 發送給管理員

3. **月報告生成** (每月 1 號凌晨 4:00)
   - 自動生成月報告
   - 包含詳細的月度分析

4. **數據清理** (週日凌晨 5:00)
   - 清理 90 天前的用戶行為數據
   - 優化數據庫性能

### 手動觸發

管理員可以手動觸發統計更新：

```typescript
import { AnalyticsScheduler } from '@/lib/analytics-scheduler';

// 手動觸發每日更新
await AnalyticsScheduler.manualUpdate('daily');

// 手動生成週報告
await AnalyticsScheduler.manualUpdate('weekly');
```

## 性能優化

### 數據庫索引

系統為所有統計集合創建了適當的索引：

```javascript
// 應用程式使用統計索引
db.app_usage_stats.createIndex({ appId: 1, date: 1 }, { unique: true });
db.app_usage_stats.createIndex({ date: -1 });

// 創作者活躍度統計索引
db.creator_activity_stats.createIndex({ creatorId: 1, date: 1 }, { unique: true });
db.creator_activity_stats.createIndex({ date: -1 });

// 用戶行為追蹤索引
db.user_behavior_tracks.createIndex({ userId: 1, timestamp: -1 });
db.user_behavior_tracks.createIndex({ sessionId: 1, timestamp: -1 });
db.user_behavior_tracks.createIndex({ action: 1, timestamp: -1 });
```

### 緩存策略

- 使用 SWR 進行客戶端數據緩存
- API 響應包含適當的緩存頭
- 統計數據按日聚合，減少查詢負載

### 批量處理

- 統計更新使用批量操作
- 用戶行為數據異步處理
- 報告生成使用後台任務

## 監控和日誌

### 錯誤處理

系統包含完整的錯誤處理機制：

- API 錯誤統一處理和記錄
- 前端錯誤邊界保護
- 統計更新失敗重試機制

### 日誌記錄

- 所有統計更新操作都有日誌記錄
- 用戶行為追蹤錯誤記錄
- 報告生成狀態追蹤

## 測試

### 單元測試

系統包含完整的測試套件：

```bash
# 運行分析系統測試
npm run test:analytics

# 運行初始化腳本
npm run init:analytics
```

### 集成測試

- API 端點測試
- 數據庫操作測試
- 組件渲染測試

## 部署注意事項

### 環境變數

確保設置以下環境變數：

```env
MONGODB_URI=mongodb://localhost:27017/vibe-coding-platform
NEXTAUTH_SECRET=your-secret-key
```

### 生產環境

在生產環境中：

1. 啟用自動化調度器
2. 配置適當的數據庫連接池
3. 設置監控和告警
4. 定期備份統計數據

## 故障排除

### 常見問題

1. **統計數據不更新**
   - 檢查數據庫連接
   - 確認調度器是否運行
   - 查看錯誤日誌

2. **圖表不顯示**
   - 確認 recharts 依賴已安裝
   - 檢查數據格式是否正確
   - 驗證 API 響應

3. **報告生成失敗**
   - 檢查日期範圍是否有效
   - 確認用戶權限
   - 查看服務器日誌

### 調試工具

系統提供了調試工具：

- `/admin/analytics` - 包含測試組件
- 瀏覽器開發者工具網絡標籤
- 服務器日誌輸出

## 未來擴展

### 計劃功能

1. **實時分析**
   - WebSocket 實時數據推送
   - 實時用戶活動監控

2. **高級分析**
   - 用戶行為路徑分析
   - 預測性分析
   - A/B 測試支援

3. **更多可視化**
   - 熱力圖
   - 地理分布圖
   - 自定義儀表板

4. **API 擴展**
   - GraphQL 支援
   - 更細粒度的數據查詢
   - 第三方集成 API

## 結論

Vibe Coding Platform 的數據分析和統計系統提供了全面的數據收集、分析和可視化功能。通過自動化的數據處理、豐富的圖表展示和靈活的報告生成，幫助平台管理員和創作者更好地了解平台表現和用戶行為，從而做出更明智的決策。