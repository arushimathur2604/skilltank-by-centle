import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'employee') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch all courses
    const allCourses = await prisma.course.findMany({
      include: {
        _count: {
          select: { tasks: true }
        }
      }
    });

    // Fetch user's enrollments
    const userEnrollments = await prisma.userCourse.findMany({
      where: { userId: session.id }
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
