'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Button, message as antdMessage } from 'antd';
import { CopyOutlined, CheckOutlined } from '@ant-design/icons';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';

interface MessageContentProps {
  content: string;
}

export default function MessageContent({ content }: MessageContentProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopyCode = async (code: string, language: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(`${language}-${code}`);
      antdMessage.success('代码已复制');
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (error) {
      antdMessage.error('复制失败');
    }
  };

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw]}
      components={{
        code({ node, inline, className, children, ...props }: any) {
          const match = /language-(\w+)/.exec(className || '');
          const language = match ? match[1] : '';
          const codeString = String(children).replace(/\n$/, '');
          const codeId = `${language}-${codeString}`;

          if (!inline && match) {
            return (
              <div style={{ position: 'relative', marginBottom: 16 }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 12px',
                  background: '#1e1e1e',
                  borderTopLeftRadius: 6,
                  borderTopRightRadius: 6,
                  borderBottom: '1px solid #333'
                }}>
                  <span style={{ color: '#858585', fontSize: 12, fontWeight: 500 }}>
                    {language.toUpperCase()}
                  </span>
                  <Button
                    type="text"
                    size="small"
                    icon={copiedCode === codeId ? <CheckOutlined /> : <CopyOutlined />}
                    onClick={() => handleCopyCode(codeString, language)}
                    style={{
                      color: copiedCode === codeId ? '#52c41a' : '#858585',
                      fontSize: 12
                    }}
                  >
                    {copiedCode === codeId ? '已复制' : '复制'}
                  </Button>
                </div>
                <SyntaxHighlighter
                  style={vscDarkPlus}
                  language={language}
                  PreTag="div"
                  customStyle={{
                    margin: 0,
                    borderTopLeftRadius: 0,
                    borderTopRightRadius: 0,
                    borderBottomLeftRadius: 6,
                    borderBottomRightRadius: 6,
                  }}
                  {...props}
                >
                  {codeString}
                </SyntaxHighlighter>
              </div>
            );
          }

          return (
            <code
              className={className}
              style={{
                background: 'rgba(139, 92, 246, 0.15)',
                color: 'var(--aurora-purple)',
                padding: '2px 8px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.9em',
                fontFamily: 'var(--font-mono)',
                border: '1px solid rgba(139, 92, 246, 0.3)'
              }}
              {...props}
            >
              {children}
            </code>
          );
        },
        p({ children }: any) {
          return <p style={{
            marginBottom: 12,
            lineHeight: 1.7,
            color: 'var(--color-text-primary)'
          }}>{children}</p>;
        },
        ul({ children }: any) {
          return <ul style={{
            marginBottom: 12,
            paddingLeft: 24,
            lineHeight: 1.8,
            color: 'var(--color-text-primary)'
          }}>{children}</ul>;
        },
        ol({ children }: any) {
          return <ol style={{
            marginBottom: 12,
            paddingLeft: 24,
            lineHeight: 1.8,
            color: 'var(--color-text-primary)'
          }}>{children}</ol>;
        },
        blockquote({ children }: any) {
          return (
            <blockquote style={{
              margin: '16px 0',
              padding: '14px 18px',
              borderLeft: '4px solid var(--aurora-purple)',
              background: 'rgba(139, 92, 246, 0.1)',
              color: 'var(--color-text-secondary)',
              borderRadius: 'var(--radius-sm)',
              fontStyle: 'italic'
            }}>
              {children}
            </blockquote>
          );
        },
        table({ children }: any) {
          return (
            <div style={{ overflowX: 'auto', marginBottom: 16 }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden'
              }}>
                {children}
              </table>
            </div>
          );
        },
        th({ children }: any) {
          return (
            <th style={{
              padding: '10px 14px',
              background: 'var(--color-bg-tertiary)',
              borderBottom: '2px solid var(--color-border)',
              textAlign: 'left',
              fontWeight: 600,
              color: 'var(--color-text-primary)',
              fontFamily: 'var(--font-display)'
            }}>
              {children}
            </th>
          );
        },
        td({ children }: any) {
          return (
            <td style={{
              padding: '10px 14px',
              borderBottom: '1px solid var(--color-border)',
              color: 'var(--color-text-secondary)'
            }}>
              {children}
            </td>
          );
        },
      }}
    >
      {content}
    </ReactMarkdown>
  );
}
