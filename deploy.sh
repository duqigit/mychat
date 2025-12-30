#!/bin/bash

# AI Chat App 部署脚本
# 用法: ./deploy.sh [production|staging|development]

set -e  # 遇到错误立即退出

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 获取部署环境（默认为 production）
ENV=${1:-production}
log_info "部署环境: $ENV"

# 检查 Node.js 和 npm
if ! command -v node &> /dev/null; then
    log_error "Node.js 未安装，请先安装 Node.js"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    log_error "npm 未安装，请先安装 npm"
    exit 1
fi

log_info "Node.js 版本: $(node -v)"
log_info "npm 版本: $(npm -v)"

# 检查 .env 文件
if [ ! -f ".env" ]; then
    log_error ".env 文件不存在，请创建 .env 文件并配置必要的环境变量"
    log_warn "可以参考 .env.example 文件"
    exit 1
fi

# 检查必要的环境变量
log_info "检查环境变量..."
REQUIRED_VARS=("DATABASE_URL" "JWT_SECRET")
for var in "${REQUIRED_VARS[@]}"; do
    if ! grep -q "^$var=" .env || grep -q "^$var=$" .env; then
        log_error "环境变量 $var 未设置或为空"
        exit 1
    fi
    log_info "✓ $var 已设置"
done

# 可选但推荐的环境变量
OPTIONAL_VARS=("DASHSCOPE_API_KEY" "ANTHROPIC_API_KEY")
for var in "${OPTIONAL_VARS[@]}"; do
    if ! grep -q "^$var=" .env || grep -q "^$var=$" .env; then
        log_warn "环境变量 $var 未设置（可选）"
    else
        log_info "✓ $var 已设置"
    fi
done

# 拉取最新代码（如果是 git 仓库）
if [ -d ".git" ]; then
    log_info "拉取最新代码..."
    git pull origin main || git pull origin master || log_warn "无法拉取最新代码，继续部署"
fi

# 安装依赖
log_info "安装依赖..."
npm ci --omit=dev || npm install --production

# 运行数据库迁移
log_info "运行数据库迁移..."
npx prisma migrate deploy

# 生成 Prisma Client
log_info "生成 Prisma Client..."
npx prisma generate

# 构建应用
log_info "构建应用..."
NODE_ENV=production npm run build

# 检查是否安装了 PM2
if command -v pm2 &> /dev/null; then
    log_info "使用 PM2 管理进程"

    # 停止旧进程
    if pm2 list | grep -q "ai-chat-app"; then
        log_info "停止旧进程..."
        pm2 stop ai-chat-app
        pm2 delete ai-chat-app
    fi

    # 启动新进程
    log_info "启动应用..."
    pm2 start npm --name "ai-chat-app" -- start
    pm2 save

    log_info "查看应用状态:"
    pm2 list

    log_info "查看日志: pm2 logs ai-chat-app"
    log_info "重启应用: pm2 restart ai-chat-app"
    log_info "停止应用: pm2 stop ai-chat-app"
else
    log_warn "PM2 未安装，将直接启动应用"
    log_warn "推荐安装 PM2: npm install -g pm2"

    # 检查端口 3000 是否被占用
    if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
        log_warn "端口 3000 已被占用，尝试停止旧进程..."
        PID=$(lsof -ti:3000)
        if [ ! -z "$PID" ]; then
            kill -9 $PID
            log_info "已停止进程 PID: $PID"
            sleep 2
        fi
    fi

    log_info "启动应用..."
    NODE_ENV=production nohup npm start > logs/app.log 2>&1 &

    log_info "应用已在后台启动"
    log_info "查看日志: tail -f logs/app.log"
fi

log_info "\n====================================="
log_info "部署完成！"
log_info "应用地址: http://localhost:3000"
log_info "Swagger 文档: http://localhost:3000/swagger"
log_info "=====================================\n"
