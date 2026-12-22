import { NextResponse } from 'next/server';
import { getGalleryImages } from '@/lib/dataStore';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const albumId = searchParams.get('albumId') || undefined;
  const images = await getGalleryImages(albumId);
  return NextResponse.json(images);
}
