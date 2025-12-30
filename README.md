# AI 聊天应用

这是一个使用 [Next.js](https://nextjs.org) 构建的 AI 聊天应用，集成了多个先进的大语言模型，包括 **Claude 3.5 Sonnet** 和**阿里云通义千问**，提供智能对话功能。

## 技术亮点

- 🤖 **多模型支持**：同时支持 Claude 3.5 Sonnet 和阿里云通义千问，用户可自由切换
- 🦜 **LangChain 集成**：使用 LangChain 框架管理 AI 对话流程
- 💬 **对话历史**：支持上下文记忆，保持连贯对话
- ⚡️ **实时响应**：流畅的 AI 回复体验
- 🎨 **现代 UI**：基于 Ant Design 构建美观的聊天界面
- 🔄 **模型切换**：前端一键切换不同 AI 模型

## 快速开始

### 前置要求

- Node.js 18.x 或更高版本
- npm、yarn、pnpm 或 bun 包管理器
- **Claude API Key**（[获取地址](https://console.anthropic.com/)）
- **阿里云通义千问 API Key**（[获取地址](https://dashscope.console.aliyun.com/)）

### 安装依赖

```bash
npm install
# 或
yarn install
# 或
pnpm install
# 或
bun install
```

### 配置环境变量

在项目根目录创建 `.env.local` 文件：

```bash
# Anthropic Claude API Key
ANTHROPIC_API_KEY=sk-ant-your-api-key-here

# 阿里云通义千问 API Key
DASHSCOPE_API_KEY=sk-your-api-key-here
```

**获取 Claude API Key 步骤：**
1. 访问 [Anthropic Console](https://console.anthropic.com/)
2. 注册/登录账号
3. 在 API Keys 页面创建新的 API Key
4. 将 API Key 复制到 `.env.local` 文件中

**获取通义千问 API Key 步骤：**
1. 访问 [阿里云 DashScope 控制台](https://dashscope.console.aliyun.com/)
2. 注册/登录阿里云账号
3. 创建 API Key
4. 将 API Key 复制到 `.env.local` 文件中

**注意**：您可以只配置其中一个 API Key，但建议配置两个以体验完整的多模型功能。

### 启动开发服务器

```bash
npm run dev
# 或
yarn dev
# 或
pnpm dev
# 或
bun dev
```

在浏览器中打开 [http://localhost:3000](http://localhost:3000) 查看应用。

您可以通过修改 `app/page.tsx` 开始编辑页面。文件保存后页面会自动更新。

## 核心技术栈

### AI 框架与模型
- **[Anthropic Claude](https://www.anthropic.com)** - Claude 3.5 Sonnet 大语言模型
  - 先进的推理和对话能力
  - 支持长上下文理解
- **[LangChain](https://js.langchain.com)** - AI 应用开发框架
  - `@langchain/core` - 核心抽象和接口
  - `@langchain/community` - 社区集成（阿里云通义千问）
- **阿里云通义千问** - 大语言模型（支持 qwen-turbo、qwen-plus、qwen-max）
- **[@anthropic-ai/sdk](https://github.com/anthropics/anthropic-sdk-typescript)** - Anthropic 官方 TypeScript SDK

### 前端框架
- **[Next.js 16](https://nextjs.org)** - React 全栈框架
  - App Router - 新一代路由系统
  - Server Components - 服务端组件
  - API Routes - 后端 API 接口
- **[React 19](https://react.dev)** - UI 组件库
- **[TypeScript](https://www.typescriptlang.org)** - 类型安全

### UI 组件
- **[Ant Design](https://ant.design)** - 企业级 UI 设计语言
- **[@ant-design/x](https://x.ant.design)** - AI 聊天组件
- **[Geist Font](https://vercel.com/font)** - 优化字体

## 了解更多

### Next.js
- [Next.js 文档](https://nextjs.org/docs) - 学习 Next.js 的特性和 API
- [Next.js 教程](https://nextjs.org/learn) - 交互式 Next.js 教程
- [Next.js GitHub 仓库](https://github.com/vercel/next.js)

### LangChain
- [LangChain.js 文档](https://js.langchain.com/docs/) - LangChain JavaScript/TypeScript 文档
- [LangChain 概念指南](https://js.langchain.com/docs/concepts) - 理解核心概念
- [LangChain GitHub](https://github.com/langchain-ai/langchainjs)

### 阿里云通义千问
- [通义千问官网](https://tongyi.aliyun.com/)
- [DashScope 文档](https://help.aliyun.com/zh/dashscope/) - API 使用文档
- [模型介绍](https://help.aliyun.com/zh/dashscope/developer-reference/model-introduction) - 了解不同模型

## 部署

### 使用 Vercel 部署

部署 Next.js 应用最简单的方式是使用 [Vercel 平台](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme)。

**重要**：部署时需要在 Vercel 项目设置中添加环境变量：
- `ANTHROPIC_API_KEY` - 您的 Anthropic Claude API Key（可选）
- `DASHSCOPE_API_KEY` - 您的阿里云通义千问 API Key（可选）

至少配置一个 API Key 以启用相应的模型。

查看 [Next.js 部署文档](https://nextjs.org/docs/app/building-your-application/deploying) 了解更多详情。

### 使用 Docker 部署

项目包含 Docker 支持，可以使用以下命令构建和运行：

```bash
# 构建镜像
docker build -t ai-chat-app .

# 运行容器（记得传入环境变量）
docker run -p 3000:3000 \
  -e ANTHROPIC_API_KEY=sk-ant-your-api-key-here \
  -e DASHSCOPE_API_KEY=sk-your-api-key-here \
  ai-chat-app
```

或使用 Docker Compose：

1. 创建 `.env` 文件并添加环境变量：
```bash
ANTHROPIC_API_KEY=sk-ant-your-api-key-here
DASHSCOPE_API_KEY=sk-your-api-key-here
```

2. 启动服务：
```bash
docker-compose up
```

## API 接口

### POST /api/chat

发送消息并获取 AI 回复。

**请求体**：
```json
{
  "message": "你好",
  "model": "claude",
  "history": [
    { "role": "user", "content": "之前的消息" },
    { "role": "assistant", "content": "之前的回复" }
  ]
}
```

**参数说明**：
- `message` (必填): 用户的消息内容
- `model` (可选): AI 模型选择，可选值为 `"claude"` 或 `"qwen"`，默认为 `"qwen"`
- `history` (可选): 对话历史记录数组

**响应**：
```json
{
  "reply": "AI 的回复内容",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "model": "claude"
}
```

### GET /api/chat

检查 API 状态和可用模型。

**响应**：
```json
{
  "status": "ok",
  "message": "Chat API is running",
  "models": {
    "qwen": ["qwen-turbo", "qwen-plus", "qwen-max"],
    "claude": ["claude-3-5-sonnet-20241022"]
  },
  "version": "2.0.0"
}
```

## 项目结构

```
ai-chat-app/
├── app/
│   ├── api/
│   │   └── chat/
│   │       └── route.ts          # LangChain 聊天 API
│   ├── lib/
│   │   └── types.ts              # TypeScript 类型定义
│   ├── page.tsx                  # 主页面
│   └── layout.tsx                # 根布局
├── public/                        # 静态资源
├── .env.local                     # 环境变量（需自行创建）
├── Dockerfile                     # Docker 配置
├── docker-compose.yml            # Docker Compose 配置
├── package.json                   # 依赖配置
└── tsconfig.json                  # TypeScript 配置
```

## 许可证

MIT
