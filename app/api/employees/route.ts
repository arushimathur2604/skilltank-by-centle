import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';
import { hash } from 'bcryptjs';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSession();
    const normalizedRole = session?.role?.toUpperCase();
    if (!session || (normalizedRole !== 'EMPLOYEE' && normalizedRole !== 'ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const employees = await prisma.user.findMany({
      where: { role: 'EMPLOYEE' },
      include: { 
        completions: true,
        userCourses: true
      },
    });
    
    // Transform to match the frontend interface
    const formatted = employees.map(e => ({
      id: e.id,
      name: e.name,
      email: e.email,
      role: e.role,
      startDate: e.startDate.toISOString(),
      completedTasks: e.completions.map(c => c.taskId),
      completions: e.completions.map(c => ({
        taskId: c.taskId,
        completedAt: c.completedAt.toISOString()
      })),
      assignedCourseIds: e.userCourses.map(uc => uc.courseId),
      avatar: e.avatar,
      mobileNumber: e.mobileNumber,
      department: e.department,
      address: e.address,
      bio: e.bio,
    }));

    return NextResponse.json(formatted);
  } catch (error) {
    console.error('Failed to fetch employees:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role?.toUpperCase() !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, email, role, startDate } = body;
    
    const password = await hash('welcome123', 10); // Default password
    
    const user = await prisma.user.create({
      data: {
        name,
        email,
        role: role || 'EMPLOYEE',
        startDate: new Date(startDate),
        password,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`,
      },
    });
    return NextResponse.json(user);
  } catch (error) {
    console.error('Failed to create employee:', error);
    return NextResponse.json({ error: 'User already exists or Invalid data' }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role?.toUpperCase() !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete employee' }, { status: 500 });
  }
}
