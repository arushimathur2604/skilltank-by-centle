import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const employeeId = searchParams.get('employeeId') || session.id;

  try {
    const history = await prisma.completion.findMany({
      where: {
        userId: employeeId,
      },
      include: {
        task: true,
      },
      orderBy: {
        completedAt: 'desc',
      },
    });

    // Structure the data clearly for the frontend
    const formattedHistory = history.map((record) => ({
      id: record.id,
      taskId: record.task.id,
      taskTitle: record.task.title,
      taskDay: record.task.day,
      completedAt: record.completedAt.toISOString(),
      taskType: record.task.type,
    }));

    return NextResponse.json(formattedHistory);
  } catch (error) {
    console.error('Failed to fetch completion history:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
