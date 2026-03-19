import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const courses = await prisma.course.findMany({
      include: {
        _count: {
          select: { tasks: true, userCourses: true }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    return NextResponse.json(courses);
  } catch (error) {
    console.error('Error fetching courses:', error);
    return NextResponse.json({ error: 'Failed to fetch courses' }, { status: 500 });
  }
}

import * as fs from 'fs';

export async function POST(req: Request) {
  try {
    fs.appendFileSync('debug.txt', `[POST /api/courses] raw cookie header: ${req.headers.get('cookie')}\n`);
    const session = await getSession();
    if (!session || session.role?.toUpperCase() !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    if (!body || !body.title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const { title, description } = body;
    const course = await prisma.course.create({
      data: {
        title: title.trim(),
        description: description?.trim(),
      },
    });
    return NextResponse.json(course);
  } catch (error) {
    console.error('Error creating course (Prisma):', error);
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Failed to create course' 
    }, { status: 500 });
  }
}
