'use client';

import { Welcome, Prompts } from '@ant-design/x';
import { BulbOutlined, CodeOutlined, QuestionCircleOutlined, RocketOutlined } from '@ant-design/icons';

interface WelcomeScreenProps {
  onSelectPrompt: (message: string) => void;
}

const prompts = [
  {
    key: 'creative-writing',
    icon: <BulbOutlined style={{ fontSize: 24, color: 'var(--aurora-cyan)' }} />,
    label: '创意写作',
    description: '帮我写一篇关于人工智能的文章',
    prompt: '请帮我写一篇关于人工智能发展现状和未来趋势的文章，大约500字'
  },
  {
    key: 'code-assistant',
    icon: <CodeOutlined style={{ fontSize: 24, color: 'var(--aurora-teal)' }} />,
    label: '代码助手',
    description: '用 Python 写一个快速排序',
    prompt: '请用 Python 实现快速排序算法，并添加详细注释'
  },
  {
    key: 'qa',
    icon: <QuestionCircleOutlined style={{ fontSize: 24, color: 'var(--aurora-pink)' }} />,
    label: '知识问答',
    description: '解释量子计算的基本原理',
    prompt: '请用通俗易懂的语言解释量子计算的基本原理'
  },
  {
    key: 'learning-plan',
    icon: <RocketOutlined style={{ fontSize: 24, color: 'var(--aurora-purple)' }} />,
    label: '学习计划',
    description: '制定一个学习计划',
    prompt: '请帮我制定一个为期3个月的前端开发学习计划'
  },
];

export default function WelcomeScreen({ onSelectPrompt }: WelcomeScreenProps) {
  return (
    <div style={{
      maxWidth: 900,
      margin: '0 auto',
      padding: '60px 20px',
      opacity: 0,
      animation: 'fade-in 0.8s ease forwards',
    }}>
      {/* 欢迎图标和标题 */}
      <div style={{
        textAlign: 'center',
        marginBottom: 'var(--space-2xl)',
      }}>
        <div style={{
          width: 100,
          height: 100,
          margin: '0 auto var(--space-lg)',
          borderRadius: 'var(--radius-xl)',
          background: 'var(--gradient-aurora)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 50,
          boxShadow: '0 8px 32px rgba(139, 92, 246, 0.4)',
          animation: 'float 6s ease-in-out infinite',
        }}>
          ✨
        </div>

        <h1 className="gradient-text" style={{
          fontSize: 42,
          fontWeight: 700,
          fontFamily: 'var(--font-display)',
          marginBottom: 'var(--space-md)',
          lineHeight: 1.2,
        }}>
          你好！我是 AI 助手
        </h1>

        <p style={{
          color: 'var(--color-text-secondary)',
          fontSize: 17,
          lineHeight: 1.6,
          maxWidth: 600,
          margin: '0 auto',
        }}>
          我可以帮你写作、编程、解答问题、制定计划等。<br />
          试试下面的提示词，或者直接输入你的问题！
        </p>
      </div>

      {/* 提示词卡片网格 */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: 'var(--space-md)',
        marginTop: 'var(--space-2xl)',
      }}>
        {prompts.map((item, index) => (
          <div
            key={item.key}
            onClick={() => onSelectPrompt(item.prompt)}
            className="glass-card"
            style={{
              padding: 'var(--space-lg)',
              cursor: 'pointer',
              transition: 'all var(--transition-base)',
              border: '1px solid var(--glass-border)',
              opacity: 0,
              animation: `fade-in 0.5s ease forwards ${0.2 + index * 0.1}s`,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.borderColor = 'var(--aurora-purple)';
              e.currentTarget.style.boxShadow = '0 12px 40px rgba(139, 92, 246, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.borderColor = 'var(--glass-border)';
              e.currentTarget.style.boxShadow = 'var(--glass-shadow)';
            }}
          >
            <div style={{ marginBottom: 'var(--space-md)' }}>
              {item.icon}
            </div>
            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 18,
              fontWeight: 600,
              color: 'var(--color-text-primary)',
              marginBottom: 'var(--space-sm)',
            }}>
              {item.label}
            </h3>
            <p style={{
              fontSize: 14,
              color: 'var(--color-text-secondary)',
              lineHeight: 1.5,
              margin: 0,
            }}>
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
