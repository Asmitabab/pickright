import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';

export async function GET(request) {
  const authCheck = await verifyAuth();
  
  // --- FIX: Check for success and return the 'response' on failure ---
  if (!authCheck.success) {
    return authCheck.response; // <-- This is the NextResponse object
  }

  return NextResponse.json(
    { success: true, data: authCheck.user },
    { status: 200 }
  );
}