import { ChatAlibabaTongyi } from "@langchain/community/chat_models/alibaba_tongyi";
import { HumanMessage, SystemMessage, AIMessage } from "@langchain/core/messages";
import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import type { AIModel } from '@/app/lib/types';
import { prisma } from '@/app/lib/prisma';
import { getUserFromRequest } from '@/app/lib/auth';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export async function POST(request: NextRequest) {
  try {
    const { message, conversationId, model = 'qwen' }: {
      message: string;
      conversationId?: string;
      model?: AIModel;
    } = await request.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: '消息内容不能为空' },
        { status: 400 }
      );
    }

    // 验证用户身份
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { error: '未授权，请先登录' },
        { status: 401 }
      );
    }

    let conversation;
    let history: Message[] = [];

    // 如果提供了会话ID，获取会话历史
    if (conversationId) {
      conversation = await prisma.conversation.findFirst({
        where: {
          id: conversationId,
          userId: user.userId,
        },
        include: {
          messages: {
            orderBy: { createdAt: 'asc' },
            take: 10, // 只取最近10条消息作为上下文
          },
        },
      });

      if (!conversation) {
        return NextResponse.json(
          { error: '会话不存在' },
          { status: 404 }
        );
      }

      history = conversation.messages.map(msg => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      }));
    } else {
      // 创建新会话
      conversation = await prisma.conversation.create({
        data: {
          userId: user.userId,
          title: message.substring(0, 50), // 使用第一条消息的前50个字符作为标题
          model,
        },
      });
    }

    // 创建流式响应
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          let fullReply = '';

          if (model === 'claude') {
            // 使用 Claude API 流式输出
            if (!process.env.ANTHROPIC_API_KEY) {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: 'Claude API Key 未配置' })}\n\n`));
              controller.close();
              return;
            }

            const anthropic = new Anthropic({
              apiKey: process.env.ANTHROPIC_API_KEY,
              ...(process.env.ANTHROPIC_BASE_URL && {
                baseURL: process.env.ANTHROPIC_BASE_URL,
              }),
            });

            const systemPrompt = "你是一个helpful、友好、专业的 AI 助手。请用简洁明了的方式回答问题。";

            const claudeMessages = history.map(msg => ({
              role: msg.role as 'user' | 'assistant',
              content: msg.content,
            }));

            claudeMessages.push({
              role: 'user' as const,
              content: message,
            });

            const stream = await anthropic.messages.stream({
              model: "claude-sonnet-4-5-20250929",
              max_tokens: 2048,
              system: systemPrompt,
              messages: claudeMessages,
            });

            for await (const chunk of stream) {
              if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
                const text = chunk.delta.text;
                fullReply += text;
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: text })}\n\n`));
              }
            }
          } else {
            // 使用通义千问 API 流式输出
            const chat = new ChatAlibabaTongyi({
              alibabaApiKey: process.env.DASHSCOPE_API_KEY,
              model: "qwen-turbo",
              temperature: 0.7,
              streaming: true,
            });

            const messages = [
              new SystemMessage("你是一个helpful、友好、专业的 AI 助手。请用简洁明了的方式回答问题。"),
              ...history.map(msg =>
                msg.role === 'user'
                  ? new HumanMessage(msg.content)
                  : new AIMessage(msg.content)
              ),
              new HumanMessage(message),
            ];

            const streamResponse = await chat.stream(messages);

            for await (const chunk of streamResponse) {
              const text = chunk.content as string;
              fullReply += text;
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: text })}\n\n`));
            }
          }

          // 保存消息到数据库
          await prisma.message.createMany({
            data: [
              {
                conversationId: conversation.id,
                role: 'user',
                content: message,
              },
              {
                conversationId: conversation.id,
                role: 'assistant',
                content: fullReply,
              },
            ],
          });

          // 发送完成信号
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true, conversationId: conversation.id })}\n\n`));
          controller.close();
        } catch (error: any) {
          console.error('Streaming error:', error);
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: error.message || '流式响应出错' })}\n\n`));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });

  } catch (error: any) {
    console.error('Chat API Error:', error);

    if (error.message?.includes('401')) {
      return NextResponse.json(
        { error: 'API Key 无效，请检查配置' },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { error: '抱歉，服务暂时不可用，请稍后重试' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    message: 'Chat API is running',
    models: {
      qwen: ['qwen-turbo', 'qwen-plus', 'qwen-max'],
      claude: ['claude-sonnet-4-5-20250929']
    },
    version: '3.0.0'
  });
}
