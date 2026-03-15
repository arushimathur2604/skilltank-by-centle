import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { taskId, completed } = await request.json();
  const userId = session.id;

  if (completed) {
    await prisma.completion.create({
      data: {
        userId,
        taskId,
      },
    });
  } else {
    await prisma.completion.deleteMany({
      where: {
        userId,
        taskId,
      },
    });
  }

  return NextResponse.json({ success: true });
}
