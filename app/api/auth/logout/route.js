// POST /api/auth/logout
// Clears the auth cookie.

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST() {
  // Set the cookie with a maxAge of 0 to delete it
  cookies().set('token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV !== 'development',
    sameSite: 'strict',
    path: '/',
    maxAge: 0,
  });

  return NextResponse.json({ success: true, message: 'Logged out' }, { status: 200 });
}

