import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { addGalleryImage, deleteGalleryImage } from '@/lib/dataStore';
import { isAdminAuthenticated } from '@/lib/auth';
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';

const ALLOWED_IMAGE_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp', 'jfif', 'gif']);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  const contentType = request.headers.get('content-type') || '';

  let title = 'Photo';
  let album_id = 'alb-1';
  let image_url = '';

  if (contentType.includes('multipart/form-data')) {
    const formData = await request.formData();
    title = (formData.get('title') as string) || 'Photo';
    album_id = (formData.get('album_id') as string) || 'alb-1';
    const manualUrl = (formData.get('image_url') as string) || '';
    const file = formData.get('file') as File | null;

    if (file && file.size > 0) {
      if (file.size > MAX_IMAGE_BYTES) {
        return NextResponse.json({ error: 'Fichier trop volumineux (max 10 Mo).' }, { status: 400 });
      }
      const rawExt = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
      if (!ALLOWED_IMAGE_EXTS.has(rawExt) || !file.type.startsWith('image/')) {
        return NextResponse.json({ error: 'Format image non autorisé (JPG, PNG, WEBP uniquement).' }, { status: 400 });
      }
      const fileExt = rawExt;
      // 1. Essai d'upload vers Supabase Storage 'gallery'
      if (isSupabaseAdminConfigured && supabaseAdmin) {
        try {
          const cleanName = `photo-${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
          const arrayBuffer = await file.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);

          const { data, error } = await supabaseAdmin.storage
            .from('gallery')
            .upload(cleanName, buffer, { contentType: file.type, upsert: true });

          if (data && !error) {
            const { data: publicData } = supabaseAdmin.storage
              .from('gallery')
              .getPublicUrl(cleanName);
            image_url = publicData.publicUrl;
          }
        } catch (err) {
          console.error('Supabase gallery upload error:', err);
        }
      }

      // 2. Fallback stockage local sous public/uploads/gallery
      if (!image_url) {
        const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'gallery');
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }

        const cleanName = `photo-${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
        const filePath = path.join(uploadDir, cleanName);

        const arrayBuffer = await file.arrayBuffer();
        fs.writeFileSync(filePath, Buffer.from(arrayBuffer));

        image_url = `/uploads/gallery/${cleanName}`;
      }
    } else if (manualUrl.trim()) {
      image_url = manualUrl.trim();
    }
  } else {
    const body = await request.json();
    title = body.title || 'Photo';
    album_id = body.album_id || 'alb-1';
    image_url = body.image_url || '';
  }

  if (!image_url) {
    return NextResponse.json({ error: 'Veuillez sélectionner un fichier image ou saisir une URL.' }, { status: 400 });
  }

  const image = await addGalleryImage({
    album_id,
    title,
    image_url,
    is_featured: false,
    is_main_hero: false,
    display_order: 99
  });

  return NextResponse.json({ image }, { status: 201 });
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (id) {
    await deleteGalleryImage(id);
  }

  return NextResponse.json({ success: true });
}
