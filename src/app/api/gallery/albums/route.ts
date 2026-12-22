import { NextResponse } from 'next/server';
import { getGalleryAlbums } from '@/lib/dataStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  const albums = await getGalleryAlbums();
  return NextResponse.json(albums);
}
