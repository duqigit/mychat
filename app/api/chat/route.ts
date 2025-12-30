import { ChatAlibabaTongyi } from "@langchain/community/chat_models/alibaba_tongyi";
import { HumanMessage, SystemMessage, AIMessage } from "@langchain/core/messages";
import { NextResponse } from 'next/server';
import type { Message } from '@/app/lib/types';

export async function POST(request: Request) {
  try {
    const { message, history = [] }: { message: string; history?: Message[] } = await request.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: '消息内容不能为空' },
        { status: 400 }
      );
    }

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

    return NextResponse.json({
      reply: response.content,
      timestamp: new Date().toISOString()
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
    models: ['qwen-turbo', 'qwen-plus', 'qwen-max'],
    version: '1.0.0'
  });
}
