import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createAdminSessionToken, verifyAdminCredentials, SESSION_COOKIE_NAME } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    if (verifyAdminCredentials(username, password)) {
      const token = createAdminSessionToken(username);
      const isHttps = request.headers.get('x-forwarded-proto') === 'https' || request.url.startsWith('https://');
      const cookieStore = await cookies();
      cookieStore.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        secure: isHttps,
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7, // 7 jours
        path: '/'
      });

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Identifiant ou mot de passe incorrect.' }, { status: 401 });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 });
  }
}
