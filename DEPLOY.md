# 部署指南

本文档说明如何部署 AI Chat App 到生产环境。

## 前置要求

1. **Node.js** >= 18.x
2. **npm** 或 **yarn**
3. **PostgreSQL** 数据库
4. **PM2**（推荐，用于进程管理）

## 快速开始

### 1. 环境配置

复制环境变量示例文件并配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，配置以下必需的环境变量：

```bash
# 数据库连接
DATABASE_URL=postgresql://user:password@localhost:5432/aichat

# JWT 密钥（使用 openssl rand -base64 32 生成）
JWT_SECRET=your-super-secret-jwt-key

# AI API Keys（至少配置一个）
DASHSCOPE_API_KEY=sk-your-dashscope-api-key
ANTHROPIC_API_KEY=sk-ant-your-anthropic-api-key
```

### 2. 安装 PM2（推荐）

PM2 是一个强大的进程管理器，可以让应用在后台运行并自动重启：

```bash
npm install -g pm2
```

### 3. 运行部署脚本

```bash
./deploy.sh
```

或指定环境：

```bash
./deploy.sh production
```

部署脚本会自动完成以下步骤：

1. ✓ 检查 Node.js 和 npm
2. ✓ 验证环境变量
3. ✓ 安装依赖
4. ✓ 运行数据库迁移
5. ✓ 构建应用
6. ✓ 启动应用（使用 PM2 或 nohup）

## PM2 常用命令

部署完成后，你可以使用以下命令管理应用：

```bash
# 查看应用状态
pm2 list

# 查看实时日志
pm2 logs ai-chat-app

# 重启应用
pm2 restart ai-chat-app

# 停止应用
pm2 stop ai-chat-app

# 查看应用详情
pm2 show ai-chat-app

# 查看监控面板
pm2 monit
```

### 开机自启动

配置 PM2 开机自启动：

```bash
pm2 startup
pm2 save
```

## 使用 PM2 配置文件部署

你也可以使用 `ecosystem.config.js` 配置文件来管理应用：

```bash
# 启动应用
pm2 start ecosystem.config.js

# 重启应用
pm2 restart ecosystem.config.js

# 停止应用
pm2 stop ecosystem.config.js

# 删除应用
pm2 delete ecosystem.config.js
```

## 手动部署步骤

如果不想使用部署脚本，也可以手动执行以下步骤：

```bash
# 1. 安装依赖
npm ci --omit=dev

# 2. 运行数据库迁移
npx prisma migrate deploy

# 3. 生成 Prisma Client
npx prisma generate

# 4. 构建应用
NODE_ENV=production npm run build

# 5. 启动应用
NODE_ENV=production npm start
```

## 生产环境优化建议

### 1. 使用 Nginx 反向代理

在生产环境建议使用 Nginx 作为反向代理：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 2. 配置 HTTPS

使用 Let's Encrypt 配置免费 SSL 证书：

```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### 3. 数据库备份

定期备份 PostgreSQL 数据库：

```bash
# 创建备份
pg_dump -U username dbname > backup_$(date +%Y%m%d_%H%M%S).sql

# 恢复备份
psql -U username dbname < backup.sql
```

### 4. 监控和日志

- 使用 PM2 监控应用状态
- 定期检查日志文件：`/logs/`
- 考虑使用外部监控服务（如 Datadog、New Relic）

## 故障排查

### 应用无法启动

1. 检查环境变量是否配置正确：`cat .env`
2. 检查数据库连接：`npx prisma db push`
3. 查看错误日志：`pm2 logs ai-chat-app`

### 端口被占用

```bash
# 查找占用 3000 端口的进程
lsof -ti:3000

# 停止进程
kill -9 $(lsof -ti:3000)
```

### 数据库迁移失败

```bash
# 重置数据库（谨慎！会删除所有数据）
npx prisma migrate reset

# 强制推送 schema
npx prisma db push --force-reset
```

## 更新部署

当代码更新后，只需重新运行部署脚本：

```bash
./deploy.sh
```

脚本会自动：
- 拉取最新代码（如果是 git 仓库）
- 安装新的依赖
- 运行数据库迁移
- 重新构建应用
- 重启服务

## 环境说明

部署脚本支持三个环境参数：

- `production`（默认）- 生产环境
- `staging` - 预发布环境
- `development` - 开发环境

```bash
./deploy.sh staging
```

## 相关链接

- [Next.js 部署文档](https://nextjs.org/docs/deployment)
- [PM2 文档](https://pm2.keymetrics.io/docs/usage/quick-start/)
- [Prisma 部署指南](https://www.prisma.io/docs/guides/deployment)
