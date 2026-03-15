import { prisma } from '@/lib/db';
import { decrypt } from '@/lib/auth';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET() {
  // Get current user session
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('session');
  if (!sessionCookie) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const session = await decrypt(sessionCookie.value) as any;
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 403 });
  }

  try {
    const comments = await prisma.taskComment.findMany({
      where: {
        author: {
          role: 'EMPLOYEE'
        }
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatar: true,
          }
        },
        task: {
          select: {
            title: true,
            day: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 5
    });

    // Check for an admin reply for each of these employee comments
    const commentsWithReplies = await Promise.all(
      comments.map(async (comment) => {
        const adminReply = await prisma.taskComment.findFirst({
          where: {
            taskId: comment.taskId,
            employeeId: comment.employeeId,
            createdAt: {
              gt: comment.createdAt
            },
            author: {
              role: 'ADMIN' // Only care about Admin responses
            }
          },
          orderBy: {
            createdAt: 'asc' // Get the very first admin reply that happened after this employee comment
          },
          include: {
            author: {
              select: {
                name: true,
                avatar: true
              }
            }
          }
        });

        return {
          ...comment,
          adminReply
        };
      })
    );

    return NextResponse.json(commentsWithReplies);
  } catch (error) {
    console.error('Failed to fetch recent comments:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
