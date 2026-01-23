import { AntdRegistry } from '@ant-design/nextjs-registry';
import { ConfigProvider, theme } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import './globals.css';
import type { Metadata, Viewport } from "next";
import { AuthProvider } from './contexts/AuthContext';

export const metadata: Metadata = {
  title: 'AI 聊天助手 - Midnight Aurora',
  description: '基于 AI 的智能对话应用',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>
        <AntdRegistry>
          <ConfigProvider
            locale={zhCN}
            theme={{
              algorithm: theme.darkAlgorithm,
              token: {
                colorPrimary: '#8b5cf6',
                colorBgBase: '#0a0e17',
                colorBgContainer: '#111827',
                colorBgElevated: '#1e2a3a',
                colorBorder: 'rgba(148, 163, 184, 0.15)',
                colorText: '#f1f5f9',
                colorTextSecondary: '#94a3b8',
                borderRadius: 12,
                fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
              },
              components: {
                Button: {
                  borderRadius: 12,
                  controlHeight: 44,
                  fontWeight: 500,
                },
                Input: {
                  borderRadius: 12,
                  controlHeight: 44,
                },
                Card: {
                  borderRadius: 16,
                },
                Modal: {
                  borderRadius: 16,
                },
              },
            }}
          >
            <AuthProvider>
              {children}
            </AuthProvider>
          </ConfigProvider>
        </AntdRegistry>
      </body>
    </html>
  );
}
