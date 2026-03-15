
import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  
  if (!session || session.role?.toUpperCase() !== 'EMPLOYEE') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    include: { completions: true },
  });

  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  return NextResponse.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    startDate: user.startDate.toISOString(),
    completedTasks: user.completions.map(c => c.taskId),
    avatar: user.avatar,
    mobileNumber: user.mobileNumber,
    department: user.department,
    address: user.address,
    bio: user.bio,
  });
}
