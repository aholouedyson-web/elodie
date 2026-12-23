import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getGalleryAlbums, getGalleryImages } from '@/lib/dataStore';
import {
  createUnlockedAlbumsToken,
  GALLERY_UNLOCK_COOKIE,
  verifyUnlockedAlbumsToken,
} from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { albumId, pin } = await request.json();
    if (!albumId || !pin) {
      return NextResponse.json({ error: 'Album et code requis.' }, { status: 400 });
    }

    const albums = await getGalleryAlbums();
    const album = albums.find((a) => a.id === albumId);
    if (!album) {
      return NextResponse.json({ error: 'Album introuvable.' }, { status: 404 });
    }

    const expectedPin = album.access_pin || '7788';
    if (String(pin).trim() !== String(expectedPin)) {
      return NextResponse.json(
        { error: 'Code secret incorrect. Veuillez vérifier auprès de moi.' },
        { status: 401 }
      );
    }

    const cookieStore = await cookies();
    const existingUnlocked = verifyUnlockedAlbumsToken(
      cookieStore.get(GALLERY_UNLOCK_COOKIE)?.value
    );
    const updatedToken = createUnlockedAlbumsToken([...existingUnlocked, album.id]);

    const isHttps = request.headers.get('x-forwarded-proto') === 'https' || request.url.startsWith('https://');

    cookieStore.set(GALLERY_UNLOCK_COOKIE, updatedToken, {
      httpOnly: true,
      secure: isHttps,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24, // 24 hours
      path: '/',
    });

    const images = await getGalleryImages(album.id);
    return NextResponse.json({ unlocked: true, images });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 });
  }
}
