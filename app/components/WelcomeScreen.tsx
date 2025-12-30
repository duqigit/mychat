'use client';

import { Card, Space, Typography } from 'antd';
import { BulbOutlined, CodeOutlined, QuestionCircleOutlined, RocketOutlined } from '@ant-design/icons';

const { Title, Paragraph } = Typography;

interface WelcomeScreenProps {
  onSelectPrompt: (message: string) => void;
}

const prompts = [
  {
    icon: <BulbOutlined style={{ fontSize: 24, color: '#1890ff' }} />,
    title: '创意写作',
    description: '帮我写一篇关于人工智能的文章',
    prompt: '请帮我写一篇关于人工智能发展现状和未来趋势的文章，大约500字'
  },
  {
    icon: <CodeOutlined style={{ fontSize: 24, color: '#52c41a' }} />,
    title: '代码助手',
    description: '用 Python 写一个快速排序',
    prompt: '请用 Python 实现快速排序算法，并添加详细注释'
  },
  {
    icon: <QuestionCircleOutlined style={{ fontSize: 24, color: '#faad14' }} />,
    title: '知识问答',
    description: '解释量子计算的基本原理',
    prompt: '请用通俗易懂的语言解释量子计算的基本原理'
  },
  {
    icon: <RocketOutlined style={{ fontSize: 24, color: '#722ed1' }} />,
    title: '学习计划',
    description: '制定一个学习计划',
    prompt: '请帮我制定一个为期3个月的前端开发学习计划'
  },
];

export default function WelcomeScreen({ onSelectPrompt }: WelcomeScreenProps) {
  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '60px 20px' }}>
      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        <Title level={2}>👋 你好！我是 AI 助手</Title>
        <Paragraph style={{ fontSize: 16, color: '#666' }}>
          我可以帮你写作、编程、解答问题、制定计划等。试试下面的提示词，或者直接输入你的问题！
        </Paragraph>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: 16
      }}>
        {prompts.map((item, index) => (
          <Card
            key={index}
            hoverable
            onClick={() => onSelectPrompt(item.prompt)}
            style={{
              cursor: 'pointer',
              transition: 'all 0.3s',
            }}
            bodyStyle={{ padding: '20px' }}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>{item.icon}</div>
              <Title level={5} style={{ margin: '8px 0' }}>
                {item.title}
              </Title>
              <Paragraph
                style={{ margin: 0, color: '#666', fontSize: 14 }}
                ellipsis={{ rows: 2 }}
              >
                {item.description}
              </Paragraph>
            </Space>
          </Card>
        ))}
      </div>
    </div>
  );
}
