import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role?.toUpperCase() !== 'EMPLOYEE') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { courseId } = await req.json();

    if (!courseId) {
      return NextResponse.json({ error: 'courseId is required' }, { status: 400 });
    }

    const userCourse = await prisma.userCourse.update({
      where: {
        userId_courseId: {
          userId: session.id,
          courseId: courseId,
        },
      },
      data: {
        startDate: new Date(),
      },
    });

    return NextResponse.json(userCourse);
  } catch (error) {
    console.error('Error starting course:', error);
    return NextResponse.json({ error: 'Failed to start course' }, { status: 500 });
  }
}
