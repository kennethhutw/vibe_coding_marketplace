# MinIO 設置說明

## 1. 安裝依賴

請執行以下命令安裝 MinIO 客戶端：

```bash
npm install minio
# 或
yarn add minio
```

## 2. 環境變數配置

在 `.env.local` 文件中已添加以下 MinIO 配置：

```env
# MinIO Configuration
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=vibe-platform
MINIO_USE_SSL=false
```

## 3. 啟動 MinIO 服務器

### 推薦：使用 Docker Compose（已包含自動配置）

```bash
# 啟動 MinIO 服務器和自動配置
docker-compose -f docker-compose.minio.yml up -d

# 查看日誌
docker-compose -f docker-compose.minio.yml logs -f

# 停止服務
docker-compose -f docker-compose.minio.yml down
```

### 或使用單獨的 Docker 命令：

```bash
docker run -p 9000:9000 -p 9001:9001 \
  --name vibe-platform-minio \
  -e "MINIO_ROOT_USER=minioadmin" \
  -e "MINIO_ROOT_PASSWORD=minioadmin" \
  -v minio_data:/data \
  minio/minio server /data --console-address ":9001"
```

## 4. 訪問 MinIO 控制台

- MinIO API: http://localhost:9000
- MinIO 控制台: http://localhost:9001
- 用戶名: minioadmin
- 密碼: minioadmin

## 5. 功能說明

已實現的功能：

### 核心功能
- ✅ MinIO 客戶端配置 (`src/lib/minio.ts`)
- ✅ 文件上傳 API (`src/app/api/upload/route.ts`)
- ✅ 文件刪除 API (`src/app/api/upload/delete/route.ts`)
- ✅ 文件列表 API (`src/app/api/upload/files/route.ts`)
- ✅ 自動創建 bucket

### 文件夾結構
- `app-logos/` - 應用程式 Logo
- `app-screenshots/` - 應用程式截圖
- `avatars/` - 用戶頭像
- `uploads/` - 其他文件

### React 組件和 Hooks
- ✅ 文件管理 Hook (`src/hooks/useFileManager.ts`)
- ✅ 通用文件上傳組件 (`src/components/common/FileUpload.tsx`)
- ✅ 拖拽上傳支援
- ✅ 文件驗證（大小、類型、尺寸）
- ✅ 預覽功能

### API 端點
- `POST /api/upload` - 上傳文件
- `DELETE /api/upload/delete?url=<file_url>` - 刪除文件
- `GET /api/upload/files?type=<file_type>` - 獲取文件列表

## 6. 測試 MinIO 連接

### 自動測試腳本：

```bash
# 測試 MinIO 連接和功能
npm run test:minio

# 測試上傳 API（需要先啟動開發服務器）
npm run test:upload
```

### 手動測試上傳功能：

1. 確保 MinIO 服務器正在運行
2. 安裝 `minio` 依賴：`npm install minio`
3. 重啟開發服務器：`npm run dev`
4. 訪問 `/creator/apps/new` 頁面
5. 上傳應用程式 Logo 進行測試

### 故障排除：

如果遇到連接問題：

1. 檢查 MinIO 服務器狀態：
   ```bash
   docker ps | grep minio
   ```

2. 檢查 MinIO 日誌：
   ```bash
   docker logs vibe-platform-minio
   ```

3. 測試 MinIO API：
   ```bash
   curl http://localhost:9000/minio/health/live
   ```

## 7. 生產環境配置

在生產環境中，請更新以下環境變數：

```env
MINIO_ENDPOINT=your-minio-server.com
MINIO_PORT=443
MINIO_ACCESS_KEY=your-access-key
MINIO_SECRET_KEY=your-secret-key
MINIO_BUCKET=vibe-platform-prod
MINIO_USE_SSL=true
```