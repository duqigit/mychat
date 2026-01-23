'use client';

import { Bubble, Sender } from '@ant-design/x';
import { Space, Button, message as antdMessage, Typography, Spin, Dropdown, Modal, Input, Select } from 'antd';
import { DeleteOutlined, RobotOutlined, LogoutOutlined, PlusOutlined, MessageOutlined, MoreOutlined, EditOutlined, MenuOutlined, CloseOutlined } from '@ant-design/icons';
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
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  // 检测移动端
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      setSidebarOpen(!mobile); // 移动端默认隐藏侧边栏
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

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
    <div
      className="animated-bg"
      style={{ height: '100vh', display: 'flex', overflow: 'hidden', position: 'relative' }}
    >
      {/* 移动端遮罩层 */}
      {isMobile && sidebarOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            zIndex: 15,
            opacity: 0,
            animation: 'fade-in 0.3s ease forwards',
          }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* 左侧对话列表 - Glassmorphism Sidebar */}
      <div style={{
        width: isMobile ? '85vw' : 280,
        maxWidth: isMobile ? 320 : 280,
        background: 'var(--glass-bg)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderRight: '1px solid var(--glass-border)',
        display: 'flex',
        flexDirection: 'column',
        position: isMobile ? 'fixed' : 'relative',
        left: isMobile ? (sidebarOpen ? 0 : '-100%') : 0,
        top: 0,
        bottom: 0,
        zIndex: 20,
        boxShadow: 'var(--glass-shadow)',
        transition: 'left 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      }}>
        {/* 对话列表标题和新建按钮 */}
        <div style={{
          padding: 'var(--space-md)',
          borderBottom: '1px solid var(--color-border)',
          background: 'rgba(17, 24, 39, 0.5)',
        }}>
          {/* 移动端关闭按钮 */}
          {isMobile && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
              <h2 className="gradient-text" style={{ margin: 0, fontSize: 20, fontFamily: 'var(--font-display)' }}>
                对话列表
              </h2>
              <Button
                type="text"
                icon={<CloseOutlined />}
                onClick={() => setSidebarOpen(false)}
                style={{
                  color: 'var(--color-text-secondary)',
                  width: 40,
                  height: 40,
                }}
              />
            </div>
          )}
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              createNewConversation();
              if (isMobile) setSidebarOpen(false);
            }}
            block
            size="large"
            style={{
              background: 'var(--gradient-aurora)',
              border: 'none',
              height: 48,
              fontSize: 16,
              fontWeight: 600,
              borderRadius: 'var(--radius-md)',
              boxShadow: '0 4px 16px rgba(139, 92, 246, 0.3)',
              transition: 'all var(--transition-base)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 24px rgba(139, 92, 246, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 16px rgba(139, 92, 246, 0.3)';
            }}
          >
            新建对话
          </Button>
        </div>

        {/* 对话列表 */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          minHeight: 0,
          padding: 'var(--space-xs)',
        }}>
          <Spin spinning={loadingConversations}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
              {conversations.map((conv, index) => (
                <div
                  key={conv.id}
                  onClick={() => {
                    loadConversationMessages(conv.id);
                    if (isMobile) setSidebarOpen(false);
                  }}
                  onMouseEnter={() => setHoveredConvId(conv.id)}
                  onMouseLeave={() => setHoveredConvId(null)}
                  style={{
                    padding: '12px 14px',
                    cursor: 'pointer',
                    background: conversationId === conv.id
                      ? 'rgba(139, 92, 246, 0.2)'
                      : 'rgba(30, 42, 58, 0.4)',
                    border: conversationId === conv.id
                      ? '1px solid rgba(139, 92, 246, 0.5)'
                      : '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    transition: 'all var(--transition-base)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    position: 'relative',
                    opacity: 0,
                    animation: `fade-in 0.4s ease forwards ${index * 0.05}s`,
                  }}
                  onMouseOver={(e) => {
                    if (conversationId !== conv.id) {
                      e.currentTarget.style.background = 'rgba(30, 42, 58, 0.7)';
                      e.currentTarget.style.borderColor = 'var(--aurora-purple)';
                      e.currentTarget.style.transform = 'translateX(4px)';
                    }
                  }}
                  onMouseOut={(e) => {
                    if (conversationId !== conv.id) {
                      e.currentTarget.style.background = 'rgba(30, 42, 58, 0.4)';
                      e.currentTarget.style.borderColor = 'var(--color-border)';
                      e.currentTarget.style.transform = 'translateX(0)';
                    }
                  }}
                >
                  <MessageOutlined
                    style={{
                      fontSize: 18,
                      color: conversationId === conv.id ? 'var(--aurora-purple)' : 'var(--aurora-teal)',
                      marginTop: 2,
                      transition: 'color var(--transition-base)'
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Text
                      ellipsis
                      style={{
                        fontWeight: conversationId === conv.id ? 600 : 400,
                        fontSize: 14,
                        display: 'block',
                        marginBottom: 4,
                        color: 'var(--color-text-primary)',
                      }}
                    >
                      {conv.title}
                    </Text>
                    <Text
                      type="secondary"
                      style={{
                        fontSize: 12,
                        color: 'var(--color-text-muted)',
                      }}
                    >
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
                        style={{
                          marginTop: 2,
                          color: 'var(--color-text-secondary)',
                        }}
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
          padding: 'var(--space-md)',
          borderTop: '1px solid var(--color-border)',
          background: 'rgba(17, 24, 39, 0.5)',
        }}>
          <Button
            icon={<LogoutOutlined />}
            onClick={handleLogout}
            block
            danger
            style={{
              height: 44,
              borderRadius: 'var(--radius-md)',
              fontWeight: 500,
            }}
          >
            退出登录
          </Button>
        </div>
      </div>

      {/* 右侧主聊天区域 */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* 移动端顶部栏 */}
        {isMobile && (
          <div
            className="glass-card"
            style={{
              padding: 'var(--space-md)',
              borderBottom: '1px solid var(--color-border)',
              background: 'var(--glass-bg)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-md)',
              zIndex: 10,
            }}
          >
            <Button
              type="text"
              icon={<MenuOutlined />}
              onClick={() => setSidebarOpen(true)}
              style={{
                color: 'var(--color-text-primary)',
                fontSize: 20,
                width: 40,
                height: 40,
              }}
            />
            <h1 className="gradient-text" style={{
              margin: 0,
              fontSize: 18,
              fontFamily: 'var(--font-display)',
              fontWeight: 600,
            }}>
              AI 聊天助手
            </h1>
          </div>
        )}

        {/* 对话区域 */}
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          background: 'var(--color-bg-primary)',
          minHeight: 0,
          position: 'relative',
        }}>
          {/* 消息列表 */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: 'var(--space-lg)',
            minHeight: 0,
            position: 'relative',
            zIndex: 1,
          }}>
            {messages.length === 0 ? (
              <WelcomeScreen onSelectPrompt={handleRequest} />
            ) : (
              <Space vertical size="large" style={{ width: '100%', maxWidth: 1000, margin: '0 auto' }}>
                {messages.map((msg, index) => (
                  <div
                    key={msg.id}
                    style={{
                      opacity: 0,
                      animation: `fade-in 0.5s ease forwards ${index * 0.1}s`,
                    }}
                  >
                    <Bubble
                      placement={msg.role === 'user' ? 'end' : 'start'}
                      avatar={msg.role === 'user' ? '👤' : '🤖'}
                      content={msg.role === 'user' ? msg.content : <MessageContent content={msg.content} />}
                      variant={msg.role === 'user' ? 'filled' : 'outlined'}
                      styles={{
                        content: {
                          background: msg.role === 'user'
                            ? 'var(--gradient-aurora)'
                            : 'var(--glass-bg)',
                          color: msg.role === 'user' ? 'white' : 'var(--color-text-primary)',
                          border: msg.role === 'user' ? 'none' : '1px solid var(--glass-border)',
                          backdropFilter: msg.role === 'assistant' ? 'blur(20px)' : 'none',
                          WebkitBackdropFilter: msg.role === 'assistant' ? 'blur(20px)' : 'none',
                          boxShadow: msg.role === 'user'
                            ? '0 4px 16px rgba(139, 92, 246, 0.3)'
                            : 'var(--glass-shadow)',
                          fontSize: 15,
                          lineHeight: 1.7,
                        },
                      }}
                    />
                  </div>
                ))}
              </Space>
            )}
          </div>

          {/* 输入框区域 */}
          <div
            className="glass-card"
            style={{
              padding: 'var(--space-md) var(--space-lg)',
              borderTop: '1px solid var(--color-border)',
              background: 'var(--glass-bg)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              position: 'relative',
              zIndex: 2,
            }}
          >
            {/* 模型选择器 */}
            <div style={{
              marginBottom: 'var(--space-sm)',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-sm)',
              flexWrap: isMobile ? 'nowrap' : 'wrap',
              overflow: isMobile ? 'hidden' : 'visible',
            }}>
              <RobotOutlined
                style={{
                  color: 'var(--aurora-purple)',
                  fontSize: 18,
                  flexShrink: 0,
                }}
              />
              <Select
                value={selectedModel}
                onChange={setSelectedModel}
                style={{ width: isMobile ? '100%' : 280, minWidth: isMobile ? 0 : 280 }}
                loading={loadingModels}
                options={models.map(model => ({
                  value: model.id,
                  label: (
                    <div>
                      <div style={{ fontWeight: 500, color: 'var(--color-text-primary)' }}>{model.id}</div>
                      <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>由 {model.owned_by} 提供</div>
                    </div>
                  ),
                }))}
                optionLabelProp="label"
                labelRender={(props) => {
                  return <span style={{ color: 'var(--color-text-primary)', fontSize: isMobile ? 13 : 14 }}>{props.value as string}</span>;
                }}
              />
            </div>
            <Sender
              placeholder="请输入消息... (Enter 发送，Shift+Enter 换行)"
              onSubmit={handleRequest}
              loading={loading}
              value={inputValue}
              onChange={setInputValue}
              style={{
                background: 'var(--color-bg-tertiary)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
