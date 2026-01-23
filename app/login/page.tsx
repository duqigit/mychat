'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Form, Input, Button, Tabs, message } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { useAuth } from '@/app/contexts/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { login, register } = useAuth();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('login');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const onLoginFinish = async (values: { email: string; password: string }) => {
    setLoading(true);
    try {
      await login(values.email, values.password);
      message.success('登录成功!');
      router.push('/chat');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || '登录失败,请重试';
      message.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const onRegisterFinish = async (values: { email: string; password: string; name?: string }) => {
    setLoading(true);
    try {
      await register(values.email, values.password, values.name);
      message.success('注册成功!');
      router.push('/chat');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || '注册失败,请重试';
      message.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="animated-bg"
      style={{
        minHeight: '100vh',
        minHeight: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        background: 'var(--color-bg-primary)',
      }}
    >
      {/* Aurora background effects */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `
            radial-gradient(ellipse at 20% 20%, rgba(20, 184, 166, 0.15) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 80%, rgba(139, 92, 246, 0.15) 0%, transparent 50%),
            radial-gradient(ellipse at 50% 50%, rgba(236, 72, 153, 0.08) 0%, transparent 60%)
          `,
          zIndex: 0,
          animation: 'aurora-shift 20s ease-in-out infinite',
        }}
      />

      {/* Login card */}
      <div
        className="glass-card"
        style={{
          width: '100%',
          maxWidth: 420,
          padding: window.innerWidth <= 768 ? '32px 24px' : '40px 32px',
          position: 'relative',
          zIndex: 1,
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(20px)',
          transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Logo and title */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div
            style={{
              width: 80,
              height: 80,
              margin: '0 auto 24px',
              borderRadius: '24px',
              background: 'var(--gradient-aurora)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 40,
              boxShadow: '0 8px 32px rgba(139, 92, 246, 0.3)',
              animation: 'float 6s ease-in-out infinite',
            }}
          >
            ✨
          </div>
          <h1
            className="gradient-text"
            style={{
              fontSize: 32,
              fontWeight: 700,
              fontFamily: 'var(--font-display)',
              marginBottom: 8,
            }}
          >
            AI 聊天助手
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 15 }}>
            探索智能对话的无限可能
          </p>
        </div>

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          centered
          items={[
            {
              key: 'login',
              label: '登录',
              children: (
                <Form
                  name="login"
                  onFinish={onLoginFinish}
                  autoComplete="off"
                  size="large"
                  style={{ marginTop: 24 }}
                >
                  <Form.Item
                    name="email"
                    rules={[
                      { required: true, message: '请输入邮箱' },
                      { type: 'email', message: '请输入有效的邮箱地址' },
                    ]}
                  >
                    <Input
                      prefix={<MailOutlined style={{ color: 'var(--color-text-muted)' }} />}
                      placeholder="邮箱地址"
                    />
                  </Form.Item>

                  <Form.Item
                    name="password"
                    rules={[
                      { required: true, message: '请输入密码' },
                      { min: 6, message: '密码至少6个字符' },
                    ]}
                  >
                    <Input.Password
                      prefix={<LockOutlined style={{ color: 'var(--color-text-muted)' }} />}
                      placeholder="密码"
                    />
                  </Form.Item>

                  <Form.Item style={{ marginBottom: 0, marginTop: 32 }}>
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={loading}
                      block
                      style={{
                        height: 48,
                        fontSize: 16,
                        fontWeight: 600,
                      }}
                    >
                      登录
                    </Button>
                  </Form.Item>
                </Form>
              ),
            },
            {
              key: 'register',
              label: '注册',
              children: (
                <Form
                  name="register"
                  onFinish={onRegisterFinish}
                  autoComplete="off"
                  size="large"
                  style={{ marginTop: 24 }}
                >
                  <Form.Item
                    name="email"
                    rules={[
                      { required: true, message: '请输入邮箱' },
                      { type: 'email', message: '请输入有效的邮箱地址' },
                    ]}
                  >
                    <Input
                      prefix={<MailOutlined style={{ color: 'var(--color-text-muted)' }} />}
                      placeholder="邮箱地址"
                    />
                  </Form.Item>

                  <Form.Item name="name">
                    <Input
                      prefix={<UserOutlined style={{ color: 'var(--color-text-muted)' }} />}
                      placeholder="昵称 (可选)"
                    />
                  </Form.Item>

                  <Form.Item
                    name="password"
                    rules={[
                      { required: true, message: '请输入密码' },
                      { min: 6, message: '密码至少6个字符' },
                    ]}
                  >
                    <Input.Password
                      prefix={<LockOutlined style={{ color: 'var(--color-text-muted)' }} />}
                      placeholder="密码"
                    />
                  </Form.Item>

                  <Form.Item
                    name="confirmPassword"
                    dependencies={['password']}
                    rules={[
                      { required: true, message: '请确认密码' },
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (!value || getFieldValue('password') === value) {
                            return Promise.resolve();
                          }
                          return Promise.reject(new Error('两次输入的密码不一致'));
                        },
                      }),
                    ]}
                  >
                    <Input.Password
                      prefix={<LockOutlined style={{ color: 'var(--color-text-muted)' }} />}
                      placeholder="确认密码"
                    />
                  </Form.Item>

                  <Form.Item style={{ marginBottom: 0, marginTop: 32 }}>
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={loading}
                      block
                      style={{
                        height: 48,
                        fontSize: 16,
                        fontWeight: 600,
                      }}
                    >
                      注册
                    </Button>
                  </Form.Item>
                </Form>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
}
