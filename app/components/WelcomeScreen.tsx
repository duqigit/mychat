'use client';

import { Welcome, Prompts } from '@ant-design/x';
import { BulbOutlined, CodeOutlined, QuestionCircleOutlined, RocketOutlined } from '@ant-design/icons';

interface WelcomeScreenProps {
  onSelectPrompt: (message: string) => void;
}

const prompts = [
  {
    key: 'creative-writing',
    icon: <BulbOutlined style={{ fontSize: 24, color: '#1890ff' }} />,
    label: '创意写作',
    description: '帮我写一篇关于人工智能的文章',
    prompt: '请帮我写一篇关于人工智能发展现状和未来趋势的文章，大约500字'
  },
  {
    key: 'code-assistant',
    icon: <CodeOutlined style={{ fontSize: 24, color: '#52c41a' }} />,
    label: '代码助手',
    description: '用 Python 写一个快速排序',
    prompt: '请用 Python 实现快速排序算法，并添加详细注释'
  },
  {
    key: 'qa',
    icon: <QuestionCircleOutlined style={{ fontSize: 24, color: '#faad14' }} />,
    label: '知识问答',
    description: '解释量子计算的基本原理',
    prompt: '请用通俗易懂的语言解释量子计算的基本原理'
  },
  {
    key: 'learning-plan',
    icon: <RocketOutlined style={{ fontSize: 24, color: '#722ed1' }} />,
    label: '学习计划',
    description: '制定一个学习计划',
    prompt: '请帮我制定一个为期3个月的前端开发学习计划'
  },
];

export default function WelcomeScreen({ onSelectPrompt }: WelcomeScreenProps) {
  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '60px 20px' }}>
      <Welcome
        icon="👋"
        title="你好！我是 AI 助手"
        description="我可以帮你写作、编程、解答问题、制定计划等。试试下面的提示词，或者直接输��你的问题！"
        style={{ marginBottom: 48 }}
      />

      <Prompts
        items={prompts}
        wrap
        onItemClick={(info) => {
          const item = info.data as typeof prompts[0];
          onSelectPrompt(item.prompt);
        }}
      />
    </div>
  );
}
