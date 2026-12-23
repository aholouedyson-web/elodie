import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getGalleryAlbums, getGalleryImages } from '@/lib/dataStore';
import {
  GALLERY_UNLOCK_COOKIE,
  isAdminAuthenticated,
  verifyUnlockedAlbumsToken,
} from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const albumId = searchParams.get('albumId') || undefined;

  const [albums, images, isAdmin] = await Promise.all([
    getGalleryAlbums(),
    getGalleryImages(albumId),
    isAdminAuthenticated(),
  ]);

  if (isAdmin) {
    return NextResponse.json(images);
  }

  const cookieStore = await cookies();
  const unlockedIds = new Set(
    verifyUnlockedAlbumsToken(cookieStore.get(GALLERY_UNLOCK_COOKIE)?.value)
  );
  const privateAlbumIds = new Set(
    albums.filter((a) => a.is_private).map((a) => a.id)
  );

  const visibleImages = images.filter(
    (img) => !img.album_id || !privateAlbumIds.has(img.album_id) || unlockedIds.has(img.album_id)
  );

  return NextResponse.json(visibleImages);
}
