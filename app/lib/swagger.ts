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
      name: 'Auth',
      description: '认证相关接口'
    },
    {
      name: 'Conversations',
      description: '对话管理接口'
    },
    {
      name: 'Chat',
      description: '聊天相关接口'
    }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          email: { type: 'string' },
          name: { type: 'string', nullable: true },
          createdAt: { type: 'string', format: 'date-time' }
        }
      },
      Conversation: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          model: { type: 'string' },
          userId: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' }
        }
      },
      Message: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          role: { type: 'string', enum: ['user', 'assistant'] },
          content: { type: 'string' },
          conversationId: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' }
        }
      },
      Error: {
        type: 'object',
        properties: {
          error: { type: 'string' }
        }
      }
    }
  },
  paths: {
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: '用户注册',
        description: '创建新用户账号',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: {
                    type: 'string',
                    format: 'email',
                    example: 'user@example.com'
                  },
                  password: {
                    type: 'string',
                    minLength: 6,
                    example: 'password123'
                  },
                  name: {
                    type: 'string',
                    example: '张三'
                  }
                }
              }
            }
          }
        },
        responses: {
          '200': {
            description: '注册成功',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string' },
                    token: { type: 'string' },
                    user: { $ref: '#/components/schemas/User' }
                  }
                }
              }
            }
          },
          '400': {
            description: '请求参数错误',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          },
          '409': {
            description: '邮箱已被注册',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          },
          '500': {
            description: '服务器错误',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          }
        }
      }
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: '用户登录',
        description: '使用邮箱和密码登录',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: {
                    type: 'string',
                    format: 'email',
                    example: 'user@example.com'
                  },
                  password: {
                    type: 'string',
                    example: 'password123'
                  }
                }
              }
            }
          }
        },
        responses: {
          '200': {
            description: '登录成功',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string' },
                    token: { type: 'string' },
                    user: { $ref: '#/components/schemas/User' }
                  }
                }
              }
            }
          },
          '400': {
            description: '请求参数错误',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          },
          '401': {
            description: '邮箱或密码错误',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          },
          '500': {
            description: '服务器错误',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          }
        }
      }
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: '获取当前用户信息',
        description: '获取已登录用户的详细信息',
        security: [
          {
            bearerAuth: []
          }
        ],
        responses: {
          '200': {
            description: '成功获取用户信息',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    user: { $ref: '#/components/schemas/User' }
                  }
                }
              }
            }
          },
          '401': {
            description: '未授权，请先登录',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          },
          '404': {
            description: '用户不存在',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          },
          '500': {
            description: '服务器错误',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          }
        }
      }
    },
    '/api/conversations': {
      get: {
        tags: ['Conversations'],
        summary: '获取用户的所有对话',
        description: '获取当前用户的所有对话列表',
        security: [
          {
            bearerAuth: []
          }
        ],
        responses: {
          '200': {
            description: '成功获取对话列表',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    conversations: {
                      type: 'array',
                      items: {
                        allOf: [
                          { $ref: '#/components/schemas/Conversation' },
                          {
                            type: 'object',
                            properties: {
                              messages: {
                                type: 'array',
                                items: { $ref: '#/components/schemas/Message' }
                              }
                            }
                          }
                        ]
                      }
                    }
                  }
                }
              }
            }
          },
          '401': {
            description: '未授权，请先登录',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          },
          '500': {
            description: '服务器错误',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          }
        }
      },
      post: {
        tags: ['Conversations'],
        summary: '创建新对话',
        description: '创建一个新的对话会话',
        security: [
          {
            bearerAuth: []
          }
        ],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  title: {
                    type: 'string',
                    example: '新对话'
                  },
                  model: {
                    type: 'string',
                    default: 'qwen',
                    example: 'qwen'
                  }
                }
              }
            }
          }
        },
        responses: {
          '200': {
            description: '成功创建对话',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    conversation: { $ref: '#/components/schemas/Conversation' }
                  }
                }
              }
            }
          },
          '401': {
            description: '未授权，请先登录',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          },
          '500': {
            description: '服务器错误',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          }
        }
      },
      delete: {
        tags: ['Conversations'],
        summary: '删除对话',
        description: '删除指定的对话',
        security: [
          {
            bearerAuth: []
          }
        ],
        parameters: [
          {
            name: 'id',
            in: 'query',
            required: true,
            schema: {
              type: 'string'
            },
            description: '对话ID'
          }
        ],
        responses: {
          '200': {
            description: '成功删除对话',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string' }
                  }
                }
              }
            }
          },
          '400': {
            description: '请求参数错误',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          },
          '401': {
            description: '未授权，请先登录',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          },
          '404': {
            description: '对话不存在',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          },
          '500': {
            description: '服务器错误',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          }
        }
      }
    },
    '/api/conversations/{id}': {
      put: {
        tags: ['Conversations'],
        summary: '修改对话标题',
        description: '修改指定对话的标题',
        security: [
          {
            bearerAuth: []
          }
        ],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: {
              type: 'string'
            },
            description: '对话ID'
          }
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['title'],
                properties: {
                  title: {
                    type: 'string',
                    description: '新的标题',
                    example: '我的新对话'
                  }
                }
              }
            }
          }
        },
        responses: {
          '200': {
            description: '成功修改标题',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string' },
                    conversation: { $ref: '#/components/schemas/Conversation' }
                  }
                }
              }
            }
          },
          '400': {
            description: '请求参数错误',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          },
          '401': {
            description: '未授权，请先登录',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          },
          '404': {
            description: '对话不存在',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          },
          '500': {
            description: '服务器错误',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          }
        }
      }
    },
    '/api/conversations/{id}/messages': {
      get: {
        tags: ['Conversations'],
        summary: '获取对话的所有消息',
        description: '获取指定对话的所有消息记录',
        security: [
          {
            bearerAuth: []
          }
        ],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: {
              type: 'string'
            },
            description: '对话ID'
          }
        ],
        responses: {
          '200': {
            description: '成功获取消息列表',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    conversation: {
                      type: 'object',
                      properties: {
                        id: { type: 'string' },
                        title: { type: 'string' },
                        model: { type: 'string' },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' }
                      }
                    },
                    messages: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/Message' }
                    }
                  }
                }
              }
            }
          },
          '401': {
            description: '未授权，请先登录',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          },
          '404': {
            description: '对话不存在',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          },
          '500': {
            description: '服务器错误',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          }
        }
      }
    },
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
