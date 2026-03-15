import { prisma } from '@/lib/db';
import { decrypt } from '@/lib/auth';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const taskId = searchParams.get('taskId');
  const employeeId = searchParams.get('employeeId');

  if (!taskId || !employeeId) {
    return NextResponse.json({ error: 'Missing taskId or employeeId' }, { status: 400 });
  }

  // Get current user session
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('session');
  if (!sessionCookie) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const session = await decrypt(sessionCookie.value) as any;
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Validation: employee can only fetch their own comments
  if (session.role === 'EMPLOYEE' && session.id !== employeeId) {
    return NextResponse.json({ error: 'Unauthorized to view these comments' }, { status: 403 });
  }

  try {
    const comments = await prisma.taskComment.findMany({
      where: {
        taskId,
        employeeId,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            role: true,
            avatar: true,
          }
        }
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    return NextResponse.json(comments);
  } catch (error) {
    console.error('Failed to fetch comments:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  // Get current user session
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('session');
  if (!sessionCookie) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const session = await decrypt(sessionCookie.value) as any;
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { taskId, employeeId, text } = body;

  if (!taskId || !employeeId || !text) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  // Validation: employee can only post to their own thread
  if (session.role === 'EMPLOYEE' && session.id !== employeeId) {
    return NextResponse.json({ error: 'Unauthorized to comment on this thread' }, { status: 403 });
  }

  try {
    const newComment = await prisma.taskComment.create({
      data: {
        text,
        taskId,
        employeeId,
        authorId: session.id,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            role: true,
            avatar: true,
          }
        }
      }
    });

    return NextResponse.json(newComment);
  } catch (error) {
    console.error('Failed to create comment:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
