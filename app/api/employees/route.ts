import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';
import { hash } from 'bcryptjs';

export async function GET() {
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
    assignedCourseIds: e.userCourses.map(uc => uc.courseId),
    avatar: e.avatar,
    mobileNumber: e.mobileNumber,
    department: e.department,
    address: e.address,
    bio: e.bio,
  }));

  return NextResponse.json(formatted);
}

export async function POST(request: Request) {
  const body = await request.json();
  const { name, email, role, startDate } = body;
  
  const password = await hash('welcome123', 10); // Default password
  
  try {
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
    return NextResponse.json({ error: 'User already exists' }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

  await prisma.user.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
