import { NextResponse } from 'next/server';
import { getGalleryAlbums } from '@/lib/dataStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  const albums = await getGalleryAlbums();
  // Never expose access_pin to public clients
  const sanitized = albums.map(({ access_pin: _pin, ...rest }) => rest);
  return NextResponse.json(sanitized);
}
