import { NextResponse } from 'next/server';

const CLAUDE_API_BASE = 'https://crs.itssx.com/api/v1';

export async function GET() {
  try {
    const response = await fetch(`${CLAUDE_API_BASE}/models`, {
      headers: {
        'x-api-key': process.env.ANTHROPIC_API_KEY || '',
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: '获取模型列表失败' },
        { status: response.status }
      );
    }

    const data = await response.json();

    // 只保留 anthropic 提供的模型
    const models = data.data.filter((model: { owned_by: string }) => model.owned_by === 'anthropic');

    return NextResponse.json({ models });
  } catch (error) {
    console.error('获取模型列表错误:', error);
    return NextResponse.json(
      { error: '获取模型列表失败' },
      { status: 500 }
    );
  }
}
