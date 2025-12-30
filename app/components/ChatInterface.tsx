'use client';

import { Bubble, Sender } from '@ant-design/x';
import { Space, Button, message as antdMessage, Card } from 'antd';
import { DeleteOutlined, ApiOutlined, RobotOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import axios from 'axios';
import WelcomeScreen from './WelcomeScreen';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export default function ChatInterface() {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);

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
      const response = await axios.post('/api/chat', {
        message: message,
        history: messages.slice(-6)
      });

      // 添加助手回复
      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: response.data.reply,
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || '发送失败，请重试';
      antdMessage.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    antdMessage.success('对话已清空');
  };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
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
                基于通义千问 · Powered by Ant Design X
              </div>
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
  );
}
