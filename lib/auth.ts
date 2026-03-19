import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const secretKey = 'secret-key-change-this-in-production';
const key = new TextEncoder().encode(secretKey);

export async function encrypt(payload: any) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(key);
}

export async function decrypt(input: string): Promise<any> {
  const { payload } = await jwtVerify(input, key, {
    algorithms: ['HS256'],
  });
  return payload;
}

import * as fs from 'fs';

export async function getSession() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session');
    
    fs.appendFileSync('debug.txt', `[getSession] cookie exists: ${!!sessionCookie}\n`);
    
    if (!sessionCookie?.value) {
      fs.appendFileSync('debug.txt', `[getSession] no session value found\n`);
      return null;
    }
    const decrypted = await decrypt(sessionCookie.value);
    fs.appendFileSync('debug.txt', `[getSession] decrypted role: ${decrypted?.role}\n`);
    return decrypted;
  } catch (error) {
    fs.appendFileSync('debug.txt', `[getSession] Error: ${error}\n`);
    return null;
  }
}

export async function updateSession(request: NextRequest) {
  const session = request.cookies.get('session')?.value;
  if (!session) return;

  // Refresh the session so it doesn't expire
  const parsed = await decrypt(session);
  parsed.expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const res = NextResponse.next();
  res.cookies.set({
    name: 'session',
    value: await encrypt(parsed),
    httpOnly: true,
    expires: parsed.expires,
  });
  return res;
}
