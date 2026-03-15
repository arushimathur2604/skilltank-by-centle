import { OAuth2Client } from 'google-auth-library';
import { prisma } from '@/lib/db';
import { encrypt } from '@/lib/auth';
import { NextResponse } from 'next/server';
import crypto from 'crypto';

const client = new OAuth2Client(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID);

export async function POST(request: Request) {
  try {
    const { credential } = await request.json();

    if (!credential) {
      return NextResponse.json({ error: 'Missing credential' }, { status: 400 });
    }

    // Verify Google ID Token
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload?.email || !payload.email_verified) {
      return NextResponse.json({ error: 'Invalid token payload or email not verified' }, { status: 400 });
    }

    const { email, name, picture } = payload;

    // Check if user exists
    let user = await prisma.user.findUnique({
      where: { email },
    });

    // Register user if they don't exist
    if (!user) {
      // Create a random secure password for the new user since they use Google Auth
      const randomPassword = crypto.randomBytes(32).toString('hex');
      
      // Instead of bcrypt.hash directly because bcrypt might be a bit slow, 
      // but we still need to store it as a compatible string. We can just use bcryptjs.
      const { hash } = await import('bcryptjs');
      const hashedPassword = await hash(randomPassword, 10);

      user = await prisma.user.create({
        data: {
          email,
          name: name || email.split('@')[0],
          password: hashedPassword,
          role: 'EMPLOYEE',
          avatar: picture,
        },
      });
    }

    // Generate custom JWT session exactly like the existing /api/auth/login endpoint
    const session = await encrypt({ id: user.id, email: user.email, role: user.role, name: user.name });

    const response = NextResponse.json({ success: true, role: user.role, id: user.id });
    
    response.cookies.set('session', session, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Google verification failed', error);
    return NextResponse.json({ error: 'Internal Server Error', details: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
