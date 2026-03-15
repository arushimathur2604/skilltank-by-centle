import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  const tasks = await prisma.task.findMany({
    orderBy: { day: 'asc' },
  });
  return NextResponse.json(tasks);
}

export async function POST(request: Request) {
  const body = await request.json();
  const task = await prisma.task.create({
    data: body,
  });
  return NextResponse.json(task);
}

export async function PUT(request: Request) {
  const body = await request.json();
  const { id, ...data } = body;
  const task = await prisma.task.update({
    where: { id },
    data,
  });
  return NextResponse.json(task);
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

  await prisma.task.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
