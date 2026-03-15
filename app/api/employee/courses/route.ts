import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const session = await getSession();
    const normalizedRole = session.role?.toUpperCase();
    if (!session || (normalizedRole !== 'EMPLOYEE' && normalizedRole !== 'ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const targetUserId = searchParams.get('userId') || session.id;

    // Security: Only admins or the user themselves can view their courses
    if (session.role?.toUpperCase() !== 'ADMIN' && session.id !== targetUserId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Fetch all courses
    const allCourses = await prisma.course.findMany({
      include: {
        _count: {
          select: { tasks: true }
        }
      }
    });

    // Fetch target user's enrollments
    const userEnrollments = await prisma.userCourse.findMany({
      where: { userId: targetUserId }
    });

    // Combine them
    const coursesWithEnrollment = allCourses.map(course => {
      const enrollment = userEnrollments.find(e => e.courseId === course.id);
      return {
        ...course,
        userEnrollment: enrollment || null
      };
    });

    return NextResponse.json(coursesWithEnrollment);
  } catch (error) {
    console.error('Error fetching employee courses:', error);
    return NextResponse.json({ error: 'Failed to fetch courses' }, { status: 500 });
  }
}
