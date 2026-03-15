import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

  const user = await prisma.user.findUnique({
    where: { id },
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

export async function PUT(request: Request) {
  try {
    const { id, name, avatar, mobileNumber, department, address, bio } = await request.json();

    if (!id || !name) {
      return NextResponse.json({ error: 'ID and Name are required' }, { status: 400 });
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        name,
        avatar: avatar || null,
        mobileNumber: mobileNumber || null,
        department: department || null,
        address: address || null,
        bio: bio || null,
      }
    });

    return NextResponse.json({ success: true, user: updatedUser });
  } catch (error) {
    console.error('Failed to update user:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
