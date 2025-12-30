export const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'AI Chat API',
    version: '1.0.0',
    description: '基于通义千问和 Ant Design X 的 AI 聊天 API 文档',
    contact: {
      name: 'API Support',
      email: 'support@example.com'
    }
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: '开发环境'
    },
    {
      url: 'https://your-production-url.com',
      description: '生产环境'
    }
  ],
  tags: [
    {
      name: 'Chat',
      description: '聊天相关接口'
    }
  ],
  paths: {
    '/api/chat': {
      post: {
        tags: ['Chat'],
        summary: '发送聊天消息',
        description: '向 AI 发送消息并获取回复',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['message'],
                properties: {
                  message: {
                    type: 'string',
                    description: '用户消息内容',
                    example: '你好，请介绍一下自己'
                  },
                  history: {
                    type: 'array',
                    description: '对话历史',
                    items: {
                      type: 'object',
                      properties: {
                        id: { type: 'string' },
                        role: {
                          type: 'string',
                          enum: ['user', 'assistant']
                        },
                        content: { type: 'string' },
                        timestamp: { type: 'string' }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        responses: {
          '200': {
            description: '成功获取 AI 回复',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    reply: {
                      type: 'string',
                      description: 'AI 回复内容'
                    },
                    timestamp: {
                      type: 'string',
                      format: 'date-time'
                    }
                  }
                }
              }
            }
          },
          '400': {
            description: '请求参数错误'
          },
          '500': {
            description: '服务器错误'
          }
        }
      },
      get: {
        tags: ['Chat'],
        summary: '健康检查',
        responses: {
          '200': {
            description: 'API 运行正常'
          }
        }
      }
    }
  }
};
