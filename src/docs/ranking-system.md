# 排行榜系統文檔

## 概述

排行榜系統是一個完整的應用程式和創作者排名解決方案，提供智能排名算法、實時更新機制和豐富的前端組件。

## 功能特色

### 🧠 智能排名算法
- **多維度評分**: 結合下載量、評分、瀏覽量、收藏數等多個指標
- **時間新鮮度**: 考慮應用程式的更新時間和創建時間
- **創作者聲譽**: 基於創作者的歷史表現和經驗
- **可配置權重**: 支援自定義各項指標的權重

### 📊 排行榜類型
1. **最熱門應用程式** - 基於綜合熱門度分數
2. **最新應用程式** - 按創建時間排序
3. **最高評分應用程式** - 按評分和評論數排序
4. **趨勢應用程式** - 基於最近增長率
5. **最受歡迎創作者** - 基於創作者聲譽分數

### ⚡ 實時更新機制
- **快取系統**: 減少資料庫查詢，提升性能
- **批次處理**: 高效處理大量更新事件
- **自動刷新**: 支援定時和事件驅動的更新
- **訂閱機制**: 實時通知數據變化

### 🎨 前端組件
- **響應式設計**: 適配各種螢幕尺寸
- **載入狀態**: 優雅的載入和錯誤處理
- **互動功能**: 手動刷新、篩選、排序等

## API 端點

### 主要排行榜 API
```
GET /api/rankings
```

**查詢參數:**
- `type`: 排行榜類型 (popular | newest | top_rated | trending | creators)
- `limit`: 數量限制 (預設 10，最多 50)
- `timeframe`: 時間範圍 (day | week | month | all)
- `category`: 應用程式類別篩選

**範例:**
```bash
# 獲取最熱門的10個應用程式
GET /api/rankings?type=popular&limit=10

# 獲取本週最新的工具類應用程式
GET /api/rankings?type=newest&timeframe=week&category=工具

# 獲取前5名創作者
GET /api/rankings?type=creators&limit=5
```

### 首頁排行榜 API
```
GET /api/rankings/homepage
```

返回首頁所需的所有排行榜數據，包括：
- 最熱門應用程式前5名
- 最新應用程式前5名
- 最受歡迎創作者前5名

### 測試和管理 API
```
GET /api/rankings/test
```

**查詢參數:**
- `action`: 操作類型 (refresh | cache-stats | clear-cache)

## 使用方法

### 1. 基本使用

```tsx
import { HomepageRankings } from '@/components/features/rankings/HomepageRankings'

export default function HomePage() {
  return (
    <div>
      <h1>首頁</h1>
      <HomepageRankings />
    </div>
  )
}
```

### 2. 使用 React Hooks

```tsx
import { usePopularApps } from '@/hooks/useRankingUpdates'

export default function PopularAppsPage() {
  const { data, loading, error, refresh } = usePopularApps(10, '工具')
  
  if (loading) return <div>載入中...</div>
  if (error) return <div>錯誤: {error}</div>
  
  return (
    <div>
      <button onClick={refresh}>刷新</button>
      {data?.map(app => (
        <div key={app._id}>{app.title}</div>
      ))}
    </div>
  )
}
```

### 3. 自定義排行榜組件

```tsx
import { RankingSection } from '@/components/features/rankings/RankingSection'

export default function CustomRanking() {
  const [apps, setApps] = useState([])
  
  return (
    <RankingSection
      title="我的排行榜"
      items={apps}
      viewAllUrl="/my-apps"
      type="app"
      icon="trophy"
      showScore={true}
    />
  )
}
```

## 配置選項

### 排名算法權重配置

```typescript
import { DEFAULT_RANKING_WEIGHTS } from '@/lib/ranking-algorithm'

// 自定義權重
const customWeights = {
  ...DEFAULT_RANKING_WEIGHTS,
  downloads: 0.4,    // 增加下載量權重
  rating: 0.3,       // 增加評分權重
  recency: 0.1       // 增加時間新鮮度權重
}
```

### 快取配置

```typescript
import { CACHE_TTL } from '@/lib/ranking-cache'

// 自定義快取時間
const customTTL = {
  HOMEPAGE: 15 * 60 * 1000,      // 15分鐘
  RANKINGS: 30 * 60 * 1000,      // 30分鐘
  TRENDING: 5 * 60 * 1000,       // 5分鐘
  CREATORS: 60 * 60 * 1000       // 1小時
}
```

## 性能優化

### 1. 快取策略
- 首頁排行榜快取30分鐘
- 一般排行榜快取1小時
- 趨勢排行榜快取15分鐘
- 創作者排行榜快取2小時

### 2. 批次更新
- 更新事件批次處理，減少資料庫負載
- 5秒或10個事件觸發一次批次處理

### 3. 資料庫索引
確保以下欄位有適當的索引：
```javascript
// App 模型索引
{ 'stats.rating': -1 }
{ 'stats.downloads': -1 }
{ createdAt: -1 }
{ status: 1 }

// User 模型索引
{ 'stats.rating': -1 }
{ role: 1 }
```

## 監控和調試

### 1. 快取統計
```bash
GET /api/rankings/test?action=cache-stats
```

### 2. 手動刷新
```bash
GET /api/rankings/test?action=refresh
```

### 3. 清除快取
```bash
GET /api/rankings/test?action=clear-cache
```

## 故障排除

### 常見問題

1. **排行榜數據為空**
   - 檢查資料庫中是否有已發布的應用程式
   - 確認 MongoDB 連接正常

2. **更新不及時**
   - 檢查快取是否過期
   - 手動觸發刷新

3. **性能問題**
   - 檢查資料庫索引
   - 調整快取時間
   - 減少批次大小

### 日誌監控

系統會輸出以下日誌：
- 快取命中/未命中
- 批次處理結果
- 錯誤和異常

## 擴展功能

### 1. 添加新的排行榜類型

```typescript
// 在 ranking-algorithm.ts 中添加新類型
export enum RankingType {
  // ... 現有類型
  MOST_REVIEWED = 'most_reviewed'
}

// 在 rankings/route.ts 中添加處理邏輯
case RankingType.MOST_REVIEWED:
  result = await getMostReviewedAppsRanking(config)
  break
```

### 2. 自定義評分算法

```typescript
export function customPopularityScore(app: AppRankingData): number {
  // 實作自定義算法
  return score
}
```

### 3. 添加實時通知

```typescript
// 使用 WebSocket 或 Server-Sent Events
import { rankingCache } from '@/lib/ranking-cache'

rankingCache.subscribe('homepage_rankings', (data) => {
  // 通知前端更新
  notifyClients(data)
})
```

## 最佳實踐

1. **合理設置快取時間**: 根據數據更新頻率調整
2. **監控性能指標**: 定期檢查響應時間和快取命中率
3. **漸進式載入**: 優先載入重要排行榜
4. **錯誤處理**: 提供友好的錯誤提示和重試機制
5. **數據驗證**: 確保排行榜數據的準確性和一致性

## 版本歷史

- **v1.0.0**: 初始版本，包含基本排行榜功能
- **v1.1.0**: 添加快取系統和實時更新
- **v1.2.0**: 優化算法和性能改進

## 貢獻指南

歡迎提交 Issue 和 Pull Request 來改進排行榜系統。請確保：
1. 遵循現有的代碼風格
2. 添加適當的測試
3. 更新相關文檔
4. 考慮向後兼容性