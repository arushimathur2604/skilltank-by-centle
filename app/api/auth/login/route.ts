import { prisma } from '@/lib/db';
import { compare } from 'bcryptjs';
import { encrypt } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const body = await request.json();
  const { email, password } = body;

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  const passwordsMatch = await compare(password, user.password);

  if (!passwordsMatch) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  // Create session
  const session = await encrypt({ id: user.id, email: user.email, role: user.role, name: user.name });

  const response = NextResponse.json({ success: true, role: user.role, id: user.id });
  
  response.cookies.set('session', session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });

  return response;
}
