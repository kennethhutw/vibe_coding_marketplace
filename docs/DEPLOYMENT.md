# Vibe Coding Platform 部署指南

## 概述

本文檔提供 Vibe Coding Platform 的完整部署指南，包括環境配置、部署流程、監控設置和故障排除。

## 目錄

1. [系統需求](#系統需求)
2. [環境配置](#環境配置)
3. [部署前準備](#部署前準備)
4. [部署流程](#部署流程)
5. [監控和維護](#監控和維護)
6. [故障排除](#故障排除)
7. [安全考量](#安全考量)

## 系統需求

### 最低硬體需求

**開發環境:**
- CPU: 2 核心
- RAM: 4GB
- 儲存: 20GB SSD
- 網路: 寬頻連接

**生產環境:**
- CPU: 4 核心 (推薦 8 核心)
- RAM: 8GB (推薦 16GB)
- 儲存: 100GB SSD (推薦 200GB)
- 網路: 高速穩定連接
- 負載均衡器支援

### 軟體需求

- **Node.js**: 18.0+ (推薦 20.x LTS)
- **npm**: 9.0+ 或 **yarn**: 1.22+
- **MongoDB**: 6.0+ (推薦 7.0+)
- **Redis**: 6.0+ (推薦 7.0+)
- **Docker**: 20.10+ (可選)
- **Kubernetes**: 1.25+ (可選)

### 雲端服務需求

- **數據庫**: MongoDB Atlas 或自建 MongoDB
- **快取**: Redis Cloud 或自建 Redis
- **檔案儲存**: AWS S3, Google Cloud Storage, 或 Cloudinary
- **CDN**: CloudFlare, AWS CloudFront, 或類似服務
- **監控**: Sentry, DataDog, 或 New Relic (可選)

## 環境配置

### 1. 環境變數設置

複製環境變數範例檔案：

```bash
# 開發環境
cp .env.example .env.local

# 生產環境
cp .env.production.example .env.production
```

### 2. 必要環境變數

```bash
# 應用程式基本配置
APP_NAME="Vibe Coding Platform"
NODE_ENV="production"
NEXTAUTH_URL="https://your-domain.com"
NEXTAUTH_SECRET="your-super-secret-key"

# 數據庫配置
MONGODB_URI="mongodb+srv://user:pass@cluster.mongodb.net/vibe-platform"

# OAuth 認證
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
GITHUB_CLIENT_ID="your-github-client-id"
GITHUB_CLIENT_SECRET="your-github-client-secret"

# Stripe 支付
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_live_..."
STRIPE_SECRET_KEY="sk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# 安全配置
ENCRYPTION_KEY="your-32-byte-hex-key"
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 3. 生成安全金鑰

```bash
# 生成 NextAuth 密鑰
openssl rand -base64 32

# 生成加密金鑰
openssl rand -hex 32
```

## 部署前準備

### 1. 代碼準備

```bash
# 克隆代碼庫
git clone https://github.com/your-org/vibe-coding-platform.git
cd vibe-coding-platform

# 安裝依賴
npm ci

# 運行測試
npm run test

# 建構應用程式
npm run build
```

### 2. 數據庫準備

```bash
# 運行數據庫遷移
npm run migrate:up

# 載入種子數據（僅開發/測試環境）
npm run seed:dev
```

### 3. 安全檢查

```bash
# 運行安全審計
npm audit

# 檢查依賴漏洞
npm run security:check

# 驗證環境配置
npm run config:validate
```

## 部署流程

### 方法 1: Docker 部署

#### 1. 建構 Docker 映像

```bash
# 建構映像
docker build -t vibe-platform:latest .

# 或使用 Docker Compose
docker-compose build
```

#### 2. 運行容器

```bash
# 使用 Docker Compose
docker-compose -f docker-compose.production.yml up -d

# 或直接運行
docker run -d \
  --name vibe-platform \
  -p 3000:3000 \
  --env-file .env.production \
  vibe-platform:latest
```

#### 3. 健康檢查

```bash
# 檢查容器狀態
docker ps

# 查看日誌
docker logs vibe-platform

# 健康檢查
curl http://localhost:3000/api/monitoring/health
```

### 方法 2: Kubernetes 部署

#### 1. 準備 Kubernetes 配置

```yaml
# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: vibe-platform
spec:
  replicas: 3
  selector:
    matchLabels:
      app: vibe-platform
  template:
    metadata:
      labels:
        app: vibe-platform
    spec:
      containers:
      - name: vibe-platform
        image: your-registry/vibe-platform:latest
        ports:
        - containerPort: 3000
        env:
        - name: NODE_ENV
          value: "production"
        envFrom:
        - secretRef:
            name: vibe-platform-secrets
```

#### 2. 部署到 Kubernetes

```bash
# 創建命名空間
kubectl create namespace vibe-platform

# 創建 secrets
kubectl create secret generic vibe-platform-secrets \
  --from-env-file=.env.production \
  -n vibe-platform

# 部署應用程式
kubectl apply -f k8s/ -n vibe-platform

# 檢查部署狀態
kubectl get pods -n vibe-platform
kubectl rollout status deployment/vibe-platform -n vibe-platform
```

### 方法 3: 雲端平台部署

#### Vercel 部署

```bash
# 安裝 Vercel CLI
npm i -g vercel

# 部署
vercel --prod

# 設置環境變數
vercel env add MONGODB_URI
vercel env add NEXTAUTH_SECRET
# ... 其他環境變數
```

#### Netlify 部署

```bash
# 安裝 Netlify CLI
npm i -g netlify-cli

# 建構並部署
npm run build
netlify deploy --prod --dir=.next
```

## 自動化部署腳本

### 使用部署腳本

```bash
# 賦予執行權限
chmod +x scripts/deploy.sh

# 部署到生產環境
./scripts/deploy.sh production v1.0.0

# 部署到測試環境
./scripts/deploy.sh staging latest
```

### CI/CD 流程

#### GitHub Actions 範例

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]
    tags: ['v*']

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '20'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run tests
      run: npm test
    
    - name: Build application
      run: npm run build
    
    - name: Deploy to production
      run: ./scripts/deploy.sh production ${{ github.ref_name }}
      env:
        MONGODB_URI: ${{ secrets.MONGODB_URI }}
        NEXTAUTH_SECRET: ${{ secrets.NEXTAUTH_SECRET }}
```

## 監控和維護

### 1. 健康檢查端點

```bash
# 系統健康狀態
curl https://your-domain.com/api/monitoring/health

# 詳細指標
curl https://your-domain.com/api/monitoring/metrics

# 日誌查詢（需要管理員權限）
curl -H "Authorization: Bearer <token>" \
  https://your-domain.com/api/monitoring/logs
```

### 2. 監控設置

#### 應用程式監控

```javascript
// 自定義監控指標
import { monitoring } from '@/lib/monitoring';

// 記錄業務指標
monitoring.recordMetric('user.registration', 1);
monitoring.recordMetric('auction.created', 1);

// 記錄性能指標
const timer = monitoring.startTimer('api.response');
// ... API 處理邏輯
timer(); // 結束計時
```

#### 外部監控服務

```bash
# Sentry 錯誤監控
SENTRY_DSN="https://your-sentry-dsn@sentry.io/project"

# DataDog 指標監控
DD_API_KEY="your-datadog-api-key"
DD_SITE="datadoghq.com"
```

### 3. 日誌管理

```bash
# 查看應用程式日誌
docker logs vibe-platform

# 使用 journalctl (systemd)
journalctl -u vibe-platform -f

# 日誌輪轉設置
logrotate /etc/logrotate.d/vibe-platform
```

### 4. 備份策略

#### 數據庫備份

```bash
# MongoDB 備份
mongodump --uri="$MONGODB_URI" --gzip --archive=backup-$(date +%Y%m%d).gz

# 自動備份腳本
0 2 * * * /path/to/backup-script.sh
```

#### 檔案備份

```bash
# 備份上傳檔案
rsync -av /app/uploads/ /backup/uploads/

# S3 同步備份
aws s3 sync s3://your-bucket s3://backup-bucket
```

## 故障排除

### 常見問題

#### 1. 應用程式無法啟動

```bash
# 檢查環境變數
env | grep -E "(MONGODB_URI|NEXTAUTH_SECRET)"

# 檢查端口占用
netstat -tlnp | grep :3000

# 檢查依賴
npm ls --depth=0
```

#### 2. 數據庫連接失敗

```bash
# 測試 MongoDB 連接
mongosh "$MONGODB_URI"

# 檢查網路連通性
telnet mongodb-host 27017

# 檢查防火牆設置
iptables -L
```

#### 3. 認證問題

```bash
# 驗證 OAuth 配置
curl -I "https://accounts.google.com/o/oauth2/auth?client_id=$GOOGLE_CLIENT_ID"

# 檢查 JWT 密鑰
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

#### 4. 性能問題

```bash
# 檢查系統資源
top
htop
iostat

# 檢查 Node.js 記憶體使用
node --inspect app.js
# 然後在 Chrome 中打開 chrome://inspect
```

### 日誌分析

```bash
# 錯誤日誌分析
grep "ERROR" /var/log/vibe-platform.log | tail -100

# 性能分析
grep "Performance" /var/log/vibe-platform.log | awk '{print $NF}' | sort -n

# API 請求分析
grep "API" /var/log/vibe-platform.log | grep "POST" | wc -l
```

## 安全考量

### 1. 網路安全

```bash
# 防火牆配置
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw deny 3000/tcp  # 不直接暴露應用程式端口
ufw enable
```

### 2. SSL/TLS 配置

```nginx
# Nginx SSL 配置
server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### 3. 安全標頭

應用程式已自動設置以下安全標頭：
- `X-XSS-Protection`
- `X-Content-Type-Options`
- `X-Frame-Options`
- `Strict-Transport-Security`
- `Content-Security-Policy`

### 4. 定期安全更新

```bash
# 更新系統套件
apt update && apt upgrade

# 更新 Node.js 依賴
npm audit fix

# 檢查安全漏洞
npm audit
```

## 擴展和優化

### 1. 水平擴展

```yaml
# Kubernetes HPA
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: vibe-platform-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: vibe-platform
  minReplicas: 3
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
```

### 2. 快取策略

```javascript
// Redis 快取配置
const redis = new Redis({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT,
  password: process.env.REDIS_PASSWORD,
  retryDelayOnFailover: 100,
  maxRetriesPerRequest: 3
});
```

### 3. CDN 配置

```javascript
// Next.js CDN 配置
module.exports = {
  assetPrefix: process.env.CDN_URL || '',
  images: {
    domains: ['your-cdn-domain.com'],
    loader: 'cloudinary',
    path: 'https://res.cloudinary.com/your-cloud/'
  }
};
```

## 聯絡支援

如果遇到部署問題，請聯絡：

- **技術支援**: tech-support@vibeplatform.com
- **緊急聯絡**: +1-xxx-xxx-xxxx
- **文檔**: https://docs.vibeplatform.com
- **社群**: https://discord.gg/vibeplatform

---

**注意**: 請確保在生產環境部署前充分測試所有功能，並備份重要數據。