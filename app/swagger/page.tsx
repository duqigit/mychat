'use client';

import dynamic from 'next/dynamic';
import { Spin } from 'antd';
import 'swagger-ui-react/swagger-ui.css';

const SwaggerUI = dynamic(() => import('swagger-ui-react'), {
  ssr: false,
  loading: () => (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      backgroundColor: 'rgba(255, 255, 255, 0.95)'
    }}>
      <Spin size="large" tip="加载 API 文档中...">
        <div />
      </Spin>
    </div>
  ),
});

export default function SwaggerPage() {
  return (
    <div style={{ height: '100vh', overflow: 'auto' }}>
      <SwaggerUI url="/api/docs" />
    </div>
  );
}
