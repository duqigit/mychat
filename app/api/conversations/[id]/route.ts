import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { getUserFromRequest } from '@/app/lib/auth';

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

// PUT /api/conversations/[id] - 修改对话标题
export async function PUT(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const user = getUserFromRequest(request);

    if (!user) {
      return NextResponse.json(
        { error: '未授权，请先登录' },
        { status: 401 }
      );
    }

    const { id: conversationId } = await params;
    const { title } = await request.json();

    if (!title || !title.trim()) {
      return NextResponse.json(
        { error: '标题不能为空' },
        { status: 400 }
      );
    }

    // 验证会话归属
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: conversationId,
        userId: user.userId,
      },
    });

    if (!conversation) {
      return NextResponse.json(
        { error: '会话不存在' },
        { status: 404 }
      );
    }

    // 更新标题
    const updatedConversation = await prisma.conversation.update({
      where: { id: conversationId },
      data: { title: title.trim() },
    });

    return NextResponse.json({
      message: '标题已更新',
      conversation: updatedConversation,
    });
  } catch (error: any) {
    console.error('Update Conversation Error:', error);
    return NextResponse.json(
      { error: '更新标题失败' },
      { status: 500 }
    );
  }
}
