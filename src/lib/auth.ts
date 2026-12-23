import crypto from 'crypto';
import { cookies } from 'next/headers';

const SESSION_COOKIE_NAME = 'admin_session';
const GALLERY_UNLOCK_COOKIE = 'gallery_unlocked';

function getSecret(): string {
  return process.env.ADMIN_JWT_SECRET || 'fallback-dev-secret-change-in-production-2026';
}

function signPayload(payload: string): string {
  return crypto
    .createHmac('sha256', getSecret())
    .update(payload)
    .digest('hex');
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function createAdminSessionToken(username: string): string {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const data = Buffer.from(JSON.stringify({ u: username, exp })).toString('base64url');
  const sig = signPayload(data);
  return `${data}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  if (!token || !token.includes('.')) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [data, sig] = parts;
  const expectedSig = signPayload(data);
  if (!safeEqual(sig, expectedSig)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (!parsed.exp || Date.now() > Number(parsed.exp)) return false;
    return true;
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

export function verifyAdminCredentials(username: string, password: string): boolean {
  const expectedUser = process.env.ADMIN_USERNAME || 'admin';
  const expectedPass = process.env.ADMIN_PASSWORD || 'admin123';
  return safeEqual(String(username || ''), expectedUser) && safeEqual(String(password || ''), expectedPass);
}

export function createUnlockedAlbumsToken(albumIds: string[]): string {
  const uniqueIds = Array.from(new Set(albumIds));
  const data = Buffer.from(JSON.stringify({ ids: uniqueIds })).toString('base64url');
  const sig = signPayload(`gal:${data}`);
  return `${data}.${sig}`;
}

export function verifyUnlockedAlbumsToken(token: string | undefined): string[] {
  if (!token || !token.includes('.')) return [];
  const parts = token.split('.');
  if (parts.length !== 2) return [];
  const [data, sig] = parts;
  const expectedSig = signPayload(`gal:${data}`);
  if (!safeEqual(sig, expectedSig)) return [];

  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    return Array.isArray(parsed.ids) ? parsed.ids.map(String) : [];
  } catch {
    return [];
  }
}

export { SESSION_COOKIE_NAME, GALLERY_UNLOCK_COOKIE };
