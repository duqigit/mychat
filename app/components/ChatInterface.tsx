'use client';

import { Bubble, Sender } from '@ant-design/x';
import { Space, Button, message as antdMessage, Card, Typography, Spin } from 'antd';
import { DeleteOutlined, ApiOutlined, RobotOutlined, LogoutOutlined, PlusOutlined, MessageOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import api from '@/app/lib/axios';
import { useAuth } from '@/app/contexts/AuthContext';
import WelcomeScreen from './WelcomeScreen';
import type { AIModel } from '@/app/lib/types';

const { Text } = Typography;

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface Conversation {
  id: string;
  title: string;
  model: AIModel;
  createdAt: string;
  updatedAt: string;
  messages?: ChatMessage[];
}

export default function ChatInterface() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState<AIModel>('qwen');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [loadingConversations, setLoadingConversations] = useState(false);

  // 加载对话列表
  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      setLoadingConversations(true);
      const response = await api.get('/api/conversations');
      setConversations(response.data.conversations || []);
    } catch (error: any) {
      console.error('加载对话列表失败:', error);
    } finally {
      setLoadingConversations(false);
    }
  };

  // 加载指定对话的历史消息
  const loadConversationMessages = async (convId: string) => {
    try {
      setLoading(true);
      const response = await api.get(`/api/conversations/${convId}/messages`);
      setMessages(response.data.messages || []);
      setConversationId(convId);
    } catch (error: any) {
      antdMessage.error('加载历史消息失败');
    } finally {
      setLoading(false);
    }
  };

  // 创建新对话
  const createNewConversation = () => {
    setMessages([]);
    setConversationId(null);
    antdMessage.success('已创建新对话');
  };

  const handleRequest = async (message: string) => {
    if (!message.trim()) return;

    // 添加用户消息
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: message,
    };
    setMessages(prev => [...prev, userMessage]);
    setLoading(true);

    try {
      const response = await api.post('/api/chat', {
        message: message,
        conversationId: conversationId,
        model: selectedModel,
      });

      // 添加助手回复
      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: response.data.reply,
      };
      setMessages(prev => [...prev, assistantMessage]);

      // 更新或设置当前对话ID
      if (response.data.conversationId) {
        setConversationId(response.data.conversationId);
      }

      // 刷新对话列表
      loadConversations();
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || '发送失败，请重试';
      antdMessage.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    createNewConversation();
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
    antdMessage.success('已退出登录');
  };

  const modelDisplayName = '通义千问';

  return (
    <div style={{ height: '100vh', display: 'flex' }}>
      {/* 左侧对话列表 */}
      <div style={{
        width: 280,
        background: '#fafafa',
        borderRight: '1px solid #e8e8e8',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* 对话列表标题和新建按钮 */}
        <div style={{
          padding: '16px',
          borderBottom: '1px solid #e8e8e8',
          background: 'white'
        }}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={createNewConversation}
            block
            size="large"
            style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: 'none'
            }}
          >
            新建对话
          </Button>
        </div>

        {/* 对话列表 */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <Spin spinning={loadingConversations}>
            <div>
              {conversations.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => loadConversationMessages(conv.id)}
                  style={{
                    padding: '12px 16px',
                    cursor: 'pointer',
                    background: conversationId === conv.id ? '#e6f7ff' : 'transparent',
                    borderLeft: conversationId === conv.id ? '3px solid #1890ff' : '3px solid transparent',
                    transition: 'all 0.3s',
                    borderBottom: '1px solid #f0f0f0',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px'
                  }}
                >
                  <MessageOutlined style={{ fontSize: 18, color: '#667eea', marginTop: 4 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Text
                      ellipsis
                      style={{
                        fontWeight: conversationId === conv.id ? 600 : 400,
                        fontSize: 14,
                        display: 'block',
                        marginBottom: 4
                      }}
                    >
                      {conv.title}
                    </Text>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      通义千问 · {new Date(conv.updatedAt).toLocaleDateString()}
                    </Text>
                  </div>
                </div>
              ))}
            </div>
          </Spin>
        </div>
      </div>

      {/* 右侧主聊天区域 */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* 顶部工具栏 */}
        <Card
          style={{
            borderRadius: 0,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            border: 'none'
          }}
          styles={{ body: { padding: '16px 24px' } }}
        >
          <Space style={{ width: '100%', justifyContent: 'space-between' }}>
            <Space>
              <RobotOutlined style={{ fontSize: 24, color: 'white' }} />
              <div>
                <div style={{ color: 'white', fontSize: 18, fontWeight: 600 }}>
                  AI 聊天助手
                </div>
                <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12 }}>
                  当前模型：{modelDisplayName} · Powered by Ant Design X
                </div>
                {user && (
                  <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11 }}>
                    用户: {user.email}
                  </div>
                )}
              </div>
            </Space>
            <Space>
              <Button
                icon={<ApiOutlined />}
                onClick={() => router.push('/swagger')}
                ghost
                style={{ color: 'white', borderColor: 'white' }}
              >
                API 文档
              </Button>
              <Button
                icon={<DeleteOutlined />}
                onClick={clearChat}
                disabled={messages.length === 0}
                danger
                ghost
                style={{ color: 'white', borderColor: 'white' }}
              >
                清空对话
              </Button>
              <Button
                icon={<LogoutOutlined />}
                onClick={handleLogout}
                ghost
                style={{ color: 'white', borderColor: 'white' }}
              >
                退出登录
              </Button>
            </Space>
          </Space>
        </Card>

        {/* 对话区域 */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#f5f7fa' }}>
          {/* 消息列表 */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
            {messages.length === 0 ? (
              <WelcomeScreen onSelectPrompt={handleRequest} />
            ) : (
              <Space vertical size="large" style={{ width: '100%' }}>
                {messages.map((msg) => (
                  <Bubble
                    key={msg.id}
                    placement={msg.role === 'user' ? 'end' : 'start'}
                    avatar={msg.role === 'user' ? '👤' : '🤖'}
                    content={msg.content}
                    variant={msg.role === 'user' ? 'filled' : 'outlined'}
                    styles={{
                      content: {
                        background: msg.role === 'user'
                          ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                          : 'white',
                        color: msg.role === 'user' ? 'white' : '#333',
                      },
                    }}
                  />
                ))}
              </Space>
            )}
          </div>

          {/* 输入框 */}
          <div style={{ padding: '16px 24px', borderTop: '1px solid #e8e8e8', background: 'white' }}>
            <Sender
              placeholder="请输入消息... (Enter 发送，Shift+Enter 换行)"
              onSubmit={handleRequest}
              loading={loading}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
