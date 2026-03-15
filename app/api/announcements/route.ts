import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';

// Fetch the latest 5 announcements for the employee dashboard (or admin)
export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const announcements = await prisma.announcement.findMany({
      orderBy: {
        createdAt: 'desc'
      },
      take: 5
    });

    return NextResponse.json(announcements);
  } catch (error) {
    console.error('Failed to fetch announcements:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Create a new announcement (Admin only)
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role?.toUpperCase() !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden. Admin access required.' }, { status: 403 });
    }

    const { title, message } = await request.json();

    if (!title || !message) {
      return NextResponse.json({ error: 'Title and message are required' }, { status: 400 });
    }

    const newAnnouncement = await prisma.announcement.create({
      data: {
        title,
        message
      }
    });

    return NextResponse.json(newAnnouncement);
  } catch (error) {
    console.error('Failed to create announcement:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
