import { getSession } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    return NextResponse.json({ user: session });
  } catch (error) {
    console.error('Me API Error:', error);
    return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
  }
}
