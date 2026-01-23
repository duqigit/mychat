'use client';

import { Bubble, Sender } from '@ant-design/x';
import { Space, Button, message as antdMessage, Typography, Spin, Dropdown, Modal, Input, Select } from 'antd';
import { DeleteOutlined, RobotOutlined, LogoutOutlined, PlusOutlined, MessageOutlined, MoreOutlined, EditOutlined } from '@ant-design/icons';
import { useRouter, useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import api from '@/app/lib/axios';
import { useAuth } from '@/app/contexts/AuthContext';
import WelcomeScreen from './WelcomeScreen';
import MessageContent from './MessageContent';

const { Text } = Typography;

interface ModelConfig {
  id: string;
  object: string;
  created: number;
  owned_by: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface Conversation {
  id: string;
  title: string;
  model?: string;
  createdAt: string;
  updatedAt: string;
  messages?: ChatMessage[];
}

export default function ChatInterface() {
  const router = useRouter();
  const params = useParams();
  const { logout } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState<string>('claude-sonnet-4-5-20250929');
  const [models, setModels] = useState<ModelConfig[]>([]);
  const [loadingModels, setLoadingModels] = useState(true);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [loadingConversations, setLoadingConversations] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [hoveredConvId, setHoveredConvId] = useState<string | null>(null);

  // 获取模型显示名称
  const getModelDisplayName = (modelId: string | undefined) => {
    if (!modelId) return '未知模型';
    return modelId;
  };

  // 加载模型列表
  useEffect(() => {
    loadModels();
  }, []);

  const loadModels = async () => {
    try {
      setLoadingModels(true);
      const response = await api.get('/api/models');
      const modelList = response.data.models || [];
      setModels(modelList);
      // 设置默认模型为第一个
      if (modelList.length > 0 && !modelList.find((m: ModelConfig) => m.id === selectedModel)) {
        setSelectedModel(modelList[0].id);
      }
    } catch (error) {
      console.error('加载模型列表失败:', error);
    } finally {
      setLoadingModels(false);
    }
  };

  // 加载对话列表
  useEffect(() => {
    loadConversations();
  }, []);

  // 从 URL 加载对话
  useEffect(() => {
    const convId = params?.id as string | undefined;
    if (convId && convId !== conversationId) {
      loadConversationMessages(convId);
    } else if (!convId && conversationId) {
      // 如果 URL 没有 ID 但当前有会话，清空
      setMessages([]);
      setConversationId(null);
    }
  }, [params?.id]);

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
      // 使用 replaceState 更新 URL，避免触发路由变化和页面重新渲染
      window.history.replaceState(null, '', `/chat/${convId}`);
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
    // 使用 replaceState 更新 URL，避免触发路由变化和页面重新渲染
    window.history.replaceState(null, '', '/chat');
    antdMessage.success('已创建新对话');
  };

  const handleRequest = async (message: string) => {
    // 去除首尾空格
    const trimmedMessage = message.trim();

    // 如果为空则不发送也不提示
    if (!trimmedMessage) return;

    // 立即清空输入框
    setInputValue('');

    // 添加用户消息
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmedMessage,
    };
    setMessages(prev => [...prev, userMessage]);
    setLoading(true);

    // 创建一个空的助手消息用于流式更新
    const assistantId = `assistant-${Date.now()}`;
    const assistantMessage: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
    };
    setMessages(prev => [...prev, assistantMessage]);

    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: trimmedMessage,
          conversationId: conversationId,
          modelId: selectedModel,
        }),
      });

      if (!response.ok) {
        throw new Error('网络请求失败');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('无法读取响应流');
      }

      let buffer = '';
      let fullContent = '';

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));

              if (data.error) {
                antdMessage.error(data.error);
                break;
              }

              if (data.content) {
                fullContent += data.content;
                // 更新助手消息内容
                setMessages(prev => prev.map(msg =>
                  msg.id === assistantId
                    ? { ...msg, content: fullContent }
                    : msg
                ));
              }

              if (data.done) {
                // 流式传输完成
                if (data.conversationId) {
                  setConversationId(data.conversationId);
                }
                // 刷新对话列表
                loadConversations();
              }
            } catch (e) {
              console.error('解析流式数据出错:', e);
            }
          }
        }
      }
    } catch (error: any) {
      const errorMsg = error.message || '发送失败，请重试';
      antdMessage.error(errorMsg);
      // 移除失败的助手消息
      setMessages(prev => prev.filter(msg => msg.id !== assistantId));
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    createNewConversation();
  };

  const handleLogout = () => {
    Modal.confirm({
      title: '确认退出',
      content: '确定要退出登录吗？',
      okText: '退出',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: () => {
        logout();
        router.push('/login');
        antdMessage.success('已退出登录');
      }
    });
  };

  // 删除对话
  const deleteConversation = async (convId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个对话吗？删除后无法恢复。',
      okText: '删除',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await api.delete(`/api/conversations?id=${convId}`);
          antdMessage.success('对话已删除');
          // 如果删除的是当前对话，清空消息
          if (conversationId === convId) {
            setMessages([]);
            setConversationId(null);
          }
          // 刷新对话列表
          loadConversations();
        } catch (error: any) {
          antdMessage.error('删除失败');
        }
      }
    });
  };

  // 修改对话标题
  const renameConversation = async (convId: string, currentTitle: string, e: React.MouseEvent) => {
    e.stopPropagation();
    let newTitle = currentTitle;
    Modal.confirm({
      title: '修改标题',
      content: (
        <Input
          defaultValue={currentTitle}
          placeholder="请输入新标题"
          onChange={(e) => { newTitle = e.target.value; }}
          onPressEnter={(e) => {
            e.preventDefault();
            Modal.destroyAll();
            updateTitle();
          }}
        />
      ),
      okText: '确定',
      cancelText: '取消',
      onOk: updateTitle
    });

    async function updateTitle() {
      if (!newTitle.trim()) {
        antdMessage.error('标题不能为空');
        return;
      }
      try {
        await api.put(`/api/conversations/${convId}`, { title: newTitle });
        antdMessage.success('标题已修改');
        // 刷新对话列表
        loadConversations();
      } catch (error: any) {
        antdMessage.error('修改失败');
      }
    }
  };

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
        <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
          <Spin spinning={loadingConversations}>
            <div>
              {conversations.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => loadConversationMessages(conv.id)}
                  onMouseEnter={() => setHoveredConvId(conv.id)}
                  onMouseLeave={() => setHoveredConvId(null)}
                  style={{
                    padding: '12px 16px',
                    cursor: 'pointer',
                    background: conversationId === conv.id ? '#e6f7ff' : 'transparent',
                    borderLeft: conversationId === conv.id ? '3px solid #1890ff' : '3px solid transparent',
                    transition: 'all 0.3s',
                    borderBottom: '1px solid #f0f0f0',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                    position: 'relative'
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
                      {getModelDisplayName(conv.model)} · {new Date(conv.updatedAt).toLocaleDateString()}
                    </Text>
                  </div>
                  {hoveredConvId === conv.id && (
                    <Dropdown
                      menu={{
                        items: [
                          {
                            key: 'rename',
                            label: '修改标题',
                            icon: <EditOutlined />,
                            onClick: (e) => renameConversation(conv.id, conv.title, e.domEvent as React.MouseEvent)
                          },
                          {
                            key: 'delete',
                            label: '删除对话',
                            icon: <DeleteOutlined />,
                            danger: true,
                            onClick: (e) => deleteConversation(conv.id, e.domEvent as React.MouseEvent)
                          }
                        ]
                      }}
                      trigger={['click']}
                    >
                      <Button
                        type="text"
                        size="small"
                        icon={<MoreOutlined />}
                        onClick={(e) => e.stopPropagation()}
                        style={{ marginTop: 2 }}
                      />
                    </Dropdown>
                  )}
                </div>
              ))}
            </div>
          </Spin>
        </div>

        {/* 退出登录按钮 */}
        <div style={{
          padding: '16px',
          borderTop: '1px solid #e8e8e8',
          background: 'white'
        }}>
          <Button
            icon={<LogoutOutlined />}
            onClick={handleLogout}
            block
            danger
          >
            退出登录
          </Button>
        </div>
      </div>

      {/* 右侧主聊天区域 */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* 对话区域 */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#f5f7fa', minHeight: 0 }}>
          {/* 消息列表 */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '24px', minHeight: 0 }}>
            {messages.length === 0 ? (
              <WelcomeScreen onSelectPrompt={handleRequest} />
            ) : (
              <Space vertical size="large" style={{ width: '100%' }}>
                {messages.map((msg) => (
                  <Bubble
                    key={msg.id}
                    placement={msg.role === 'user' ? 'end' : 'start'}
                    avatar={msg.role === 'user' ? '👤' : '🤖'}
                    content={msg.role === 'user' ? msg.content : <MessageContent content={msg.content} />}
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
            <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <RobotOutlined style={{ color: '#667eea' }} />
              <Select
                value={selectedModel}
                onChange={setSelectedModel}
                style={{ width: 280 }}
                loading={loadingModels}
                options={models.map(model => ({
                  value: model.id,
                  label: (
                    <div>
                      <div style={{ fontWeight: 500 }}>{model.id}</div>
                      <div style={{ fontSize: 12, color: '#888' }}>由 {model.owned_by} 提供</div>
                    </div>
                  ),
                }))}
                optionLabelProp="label"
                labelRender={(props) => {
                  return props.value as string;
                }}
              />
            </div>
            <Sender
              placeholder="请输入消息... (Enter 发送，Shift+Enter 换行)"
              onSubmit={handleRequest}
              loading={loading}
              value={inputValue}
              onChange={setInputValue}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
