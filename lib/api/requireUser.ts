import { cookies } from 'next/headers';
import { verifyAccessToken } from '../verifyJWT';
import { NextResponse } from 'next/server';

export async function requireUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get('access_token')?.value;
  
  if (!token) {
    return {
      user: null,
      response: NextResponse.json({ status: 'error', message: 'Unauthorized', statusCode: 401 }, { status: 401 })
    };
  }
  const user = await verifyAccessToken(token || '');
  if (!user) {
    return {
      user: null,
      response: NextResponse.json({ status: 'error', message: 'Invalid token', statusCode: 401 }, { status: 401 })
    };
  }

  return { user, response: null };
}
