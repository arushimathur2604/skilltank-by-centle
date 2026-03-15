import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { userId, courseId } = await req.json();

    if (!userId || !courseId) {
      return NextResponse.json({ error: 'userId and courseId are required' }, { status: 400 });
    }

    // Check if assignment already exists
    const existingAssignment = await prisma.userCourse.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    if (existingAssignment) {
      return NextResponse.json({ message: 'Course already assigned to this user' });
    }

    const assignment = await prisma.userCourse.create({
      data: {
        userId,
        courseId,
      },
    });

    return NextResponse.json(assignment);
  } catch (error) {
    console.error('Error assigning course:', error);
    return NextResponse.json({ error: 'Failed to assign course' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { userId, courseId } = await req.json();

    if (!userId || !courseId) {
      return NextResponse.json({ error: 'userId and courseId are required' }, { status: 400 });
    }

    await prisma.userCourse.delete({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    return NextResponse.json({ success: true, message: 'Course unassigned successfully' });
  } catch (error) {
    console.error('Error unassigning course:', error);
    return NextResponse.json({ error: 'Failed to unassign course' }, { status: 500 });
  }
}
