import { ChatAlibabaTongyi } from "@langchain/community/chat_models/alibaba_tongyi";
import { HumanMessage, SystemMessage, AIMessage } from "@langchain/core/messages";
import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import type { Message, AIModel } from '@/app/lib/types';

export async function POST(request: Request) {
  try {
    const { message, history = [], model = 'qwen' }: { message: string; history?: Message[]; model?: AIModel } = await request.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: '消息内容不能为空' },
        { status: 400 }
      );
    }

    let reply: string;

    if (model === 'claude') {
      // 使用 Claude API
      if (!process.env.ANTHROPIC_API_KEY) {
        return NextResponse.json(
          { error: 'Claude API Key 未配置' },
          { status: 500 }
        );
      }

      const anthropic = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY,
      });

      const systemPrompt = "你是一个helpful、友好、专业的 AI 助手。请用简洁明了的方式回答问题。";

      const claudeMessages = history.slice(-6).map(msg => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      }));

      claudeMessages.push({
        role: 'user' as const,
        content: message,
      });

      const response = await anthropic.messages.create({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 1024,
        system: systemPrompt,
        messages: claudeMessages,
      });

      reply = response.content[0].type === 'text' ? response.content[0].text : '';
    } else {
      // 使用通义千问 API
      const chat = new ChatAlibabaTongyi({
        alibabaApiKey: process.env.DASHSCOPE_API_KEY,
        model: "qwen-turbo",
        temperature: 0.7,
      });

      const messages = [
        new SystemMessage("你是一个helpful、友好、专业的 AI 助手。请用简洁明了的方式回答问题。"),
        ...history.slice(-6).map(msg =>
          msg.role === 'user'
            ? new HumanMessage(msg.content)
            : new AIMessage(msg.content)
        ),
        new HumanMessage(message),
      ];

      const response = await chat.invoke(messages);
      reply = response.content as string;
    }

    return NextResponse.json({
      reply,
      timestamp: new Date().toISOString(),
      model,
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
      claude: ['claude-3-5-sonnet-20241022']
    },
    version: '2.0.0'
  });
}
