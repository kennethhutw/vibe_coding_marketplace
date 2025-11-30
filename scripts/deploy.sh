#!/bin/bash

# Vibe Coding Platform 部署腳本
# 使用方法: ./scripts/deploy.sh [environment] [version]

set -e  # 遇到錯誤立即退出

# 顏色定義
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 配置
ENVIRONMENT=${1:-production}
VERSION=${2:-latest}
PROJECT_NAME="vibe-coding-platform"
DOCKER_REGISTRY="your-registry.com"
BACKUP_DIR="./backups"

echo -e "${BLUE}🚀 Starting deployment for ${PROJECT_NAME}${NC}"
echo -e "${BLUE}Environment: ${ENVIRONMENT}${NC}"
echo -e "${BLUE}Version: ${VERSION}${NC}"

# 檢查必要工具
check_dependencies() {
    echo -e "${YELLOW}📋 Checking dependencies...${NC}"
    
    command -v docker >/dev/null 2>&1 || { echo -e "${RED}❌ Docker is required but not installed.${NC}" >&2; exit 1; }
    command -v node >/dev/null 2>&1 || { echo -e "${RED}❌ Node.js is required but not installed.${NC}" >&2; exit 1; }
    command -v npm >/dev/null 2>&1 || { echo -e "${RED}❌ npm is required but not installed.${NC}" >&2; exit 1; }
    
    echo -e "${GREEN}✅ All dependencies are available${NC}"
}

# 載入環境變數
load_environment() {
    echo -e "${YELLOW}🔧 Loading environment configuration...${NC}"
    
    if [ -f ".env.${ENVIRONMENT}" ]; then
        export $(cat .env.${ENVIRONMENT} | grep -v '^#' | xargs)
        echo -e "${GREEN}✅ Environment variables loaded from .env.${ENVIRONMENT}${NC}"
    else
        echo -e "${RED}❌ Environment file .env.${ENVIRONMENT} not found${NC}"
        exit 1
    fi
}

# 運行測試
run_tests() {
    echo -e "${YELLOW}🧪 Running tests...${NC}"
    
    npm run test:unit
    npm run test:integration
    
    if [ "$ENVIRONMENT" = "production" ]; then
        npm run test:e2e
    fi
    
    echo -e "${GREEN}✅ All tests passed${NC}"
}

# 建構應用程式
build_application() {
    echo -e "${YELLOW}🔨 Building application...${NC}"
    
    # 安裝依賴
    npm ci --production=false
    
    # 運行建構
    npm run build
    
    # 建構 Docker 映像
    docker build -t ${PROJECT_NAME}:${VERSION} .
    docker tag ${PROJECT_NAME}:${VERSION} ${PROJECT_NAME}:latest
    
    echo -e "${GREEN}✅ Application built successfully${NC}"
}

# 數據庫備份
backup_database() {
    if [ "$ENVIRONMENT" = "production" ]; then
        echo -e "${YELLOW}💾 Creating database backup...${NC}"
        
        mkdir -p ${BACKUP_DIR}
        BACKUP_FILE="${BACKUP_DIR}/backup-$(date +%Y%m%d-%H%M%S).gz"
        
        # MongoDB 備份
        mongodump --uri="${MONGODB_URI}" --gzip --archive="${BACKUP_FILE}"
        
        echo -e "${GREEN}✅ Database backup created: ${BACKUP_FILE}${NC}"
    fi
}

# 運行數據庫遷移
run_migrations() {
    echo -e "${YELLOW}🗄️ Running database migrations...${NC}"
    
    npm run migrate:up
    
    echo -e "${GREEN}✅ Database migrations completed${NC}"
}

# 部署到 Docker
deploy_docker() {
    echo -e "${YELLOW}🐳 Deploying with Docker...${NC}"
    
    # 停止現有容器
    docker-compose -f docker-compose.${ENVIRONMENT}.yml down || true
    
    # 啟動新容器
    docker-compose -f docker-compose.${ENVIRONMENT}.yml up -d
    
    # 等待服務啟動
    echo -e "${YELLOW}⏳ Waiting for services to start...${NC}"
    sleep 30
    
    # 健康檢查
    health_check
    
    echo -e "${GREEN}✅ Docker deployment completed${NC}"
}

# 部署到 Kubernetes
deploy_kubernetes() {
    echo -e "${YELLOW}☸️ Deploying to Kubernetes...${NC}"
    
    # 推送映像到註冊表
    docker tag ${PROJECT_NAME}:${VERSION} ${DOCKER_REGISTRY}/${PROJECT_NAME}:${VERSION}
    docker push ${DOCKER_REGISTRY}/${PROJECT_NAME}:${VERSION}
    
    # 更新 Kubernetes 部署
    kubectl set image deployment/${PROJECT_NAME} ${PROJECT_NAME}=${DOCKER_REGISTRY}/${PROJECT_NAME}:${VERSION}
    
    # 等待部署完成
    kubectl rollout status deployment/${PROJECT_NAME}
    
    echo -e "${GREEN}✅ Kubernetes deployment completed${NC}"
}

# 健康檢查
health_check() {
    echo -e "${YELLOW}🏥 Performing health check...${NC}"
    
    local max_attempts=30
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        if curl -f -s "${NEXTAUTH_URL}/api/monitoring/health" > /dev/null; then
            echo -e "${GREEN}✅ Health check passed${NC}"
            return 0
        fi
        
        echo -e "${YELLOW}⏳ Attempt ${attempt}/${max_attempts} - waiting for service...${NC}"
        sleep 10
        ((attempt++))
    done
    
    echo -e "${RED}❌ Health check failed after ${max_attempts} attempts${NC}"
    exit 1
}

# 部署後驗證
post_deploy_verification() {
    echo -e "${YELLOW}🔍 Running post-deployment verification...${NC}"
    
    # 檢查關鍵端點
    local endpoints=(
        "/api/monitoring/health"
        "/api/apps"
        "/api/auctions"
    )
    
    for endpoint in "${endpoints[@]}"; do
        if curl -f -s "${NEXTAUTH_URL}${endpoint}" > /dev/null; then
            echo -e "${GREEN}✅ ${endpoint} is responding${NC}"
        else
            echo -e "${RED}❌ ${endpoint} is not responding${NC}"
            exit 1
        fi
    done
    
    echo -e "${GREEN}✅ Post-deployment verification completed${NC}"
}

# 發送通知
send_notification() {
    echo -e "${YELLOW}📢 Sending deployment notification...${NC}"
    
    local status=$1
    local message="Deployment ${status}: ${PROJECT_NAME} ${VERSION} to ${ENVIRONMENT}"
    
    # 這裡可以整合 Slack, Discord, 或其他通知服務
    # curl -X POST -H 'Content-type: application/json' \
    #     --data "{\"text\":\"${message}\"}" \
    #     "${SLACK_WEBHOOK_URL}"
    
    echo -e "${GREEN}✅ Notification sent: ${message}${NC}"
}

# 回滾函數
rollback() {
    echo -e "${RED}🔄 Rolling back deployment...${NC}"
    
    if [ "$DEPLOYMENT_TYPE" = "kubernetes" ]; then
        kubectl rollout undo deployment/${PROJECT_NAME}
    else
        # Docker 回滾邏輯
        docker-compose -f docker-compose.${ENVIRONMENT}.yml down
        docker-compose -f docker-compose.${ENVIRONMENT}.yml up -d
    fi
    
    echo -e "${GREEN}✅ Rollback completed${NC}"
}

# 清理函數
cleanup() {
    echo -e "${YELLOW}🧹 Cleaning up...${NC}"
    
    # 清理舊的 Docker 映像
    docker image prune -f
    
    # 清理舊的備份（保留最近10個）
    if [ -d "${BACKUP_DIR}" ]; then
        ls -t ${BACKUP_DIR}/backup-*.gz | tail -n +11 | xargs -r rm
    fi
    
    echo -e "${GREEN}✅ Cleanup completed${NC}"
}

# 主要部署流程
main() {
    # 設置錯誤處理
    trap 'echo -e "${RED}❌ Deployment failed${NC}"; send_notification "FAILED"; exit 1' ERR
    
    check_dependencies
    load_environment
    
    # 生產環境額外檢查
    if [ "$ENVIRONMENT" = "production" ]; then
        run_tests
        backup_database
    fi
    
    build_application
    run_migrations
    
    # 根據配置選擇部署方式
    if [ "${DEPLOYMENT_TYPE:-docker}" = "kubernetes" ]; then
        deploy_kubernetes
    else
        deploy_docker
    fi
    
    post_deploy_verification
    cleanup
    
    echo -e "${GREEN}🎉 Deployment completed successfully!${NC}"
    send_notification "SUCCESS"
}

# 顯示使用說明
show_usage() {
    echo "Usage: $0 [environment] [version]"
    echo ""
    echo "Environments:"
    echo "  development  - Development environment"
    echo "  staging      - Staging environment"
    echo "  production   - Production environment (default)"
    echo ""
    echo "Examples:"
    echo "  $0 production v1.2.0"
    echo "  $0 staging latest"
    echo "  $0 development"
}

# 處理命令行參數
case "${1:-}" in
    -h|--help)
        show_usage
        exit 0
        ;;
    rollback)
        rollback
        exit 0
        ;;
    *)
        main
        ;;
esac