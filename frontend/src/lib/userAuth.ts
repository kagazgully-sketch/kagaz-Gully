import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export const USER_SESSION_COOKIE = 'kg_user_session';

export async function getUserSessionToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(USER_SESSION_COOKIE)?.value || null;
}

export function attachUserSessionCookie(response: NextResponse, token: string) {
  response.cookies.set({
    name: USER_SESSION_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  });
}

export function clearUserSessionCookie(response: NextResponse) {
  response.cookies.set({
    name: USER_SESSION_COOKIE,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}
