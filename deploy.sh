#!/bin/bash
echo "=================================="
echo "🚀 开始部署 AI Chat App"
echo "=================================="

echo "📥 1. 拉取最新代码..."
git pull origin master

if [ $? -ne 0 ]; then
    echo "❌ Git 拉取失败"
    exit 1
fi

echo "🔍 2. 检查配置文件..."
if [ ! -f ".env" ]; then
    echo "❌ .env 文件不存在，请创建 .env 文件并配置必要的环境变量"
    exit 1
fi

if [ ! -f "docker-compose.yml" ]; then
    echo "❌ docker-compose.yml 不存在"
    exit 1
fi

echo "🔨 3. 构建 Docker 镜像..."
docker compose build

if [ $? -ne 0 ]; then
    echo "❌ Docker 构建失败"
    exit 1
fi

echo "🚀 4. 重启容器..."
docker compose up -d

if [ $? -ne 0 ]; then
    echo "❌ 容器启动失败"
    exit 1
fi

echo "⏳ 5. 等待服务启动..."
sleep 5

echo "✅ 6. 部署完成！"
echo "=================================="
echo "📊 容器状态："
docker compose ps
echo "=================================="
echo "🌐 访问地址: http://localhost:3000"
echo "💡 查看日志: docker compose logs -f"
echo "💡 App日志: docker compose logs app"
echo "=================================="
