import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { updateSiteSettings } from '@/lib/dataStore';
import { isAdminAuthenticated } from '@/lib/auth';
import { SiteSettings } from '@/types';

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  const body = await request.json();
  const allowed: Partial<SiteSettings> = {};
  const fields: (keyof SiteSettings)[] = [
    'pseudo',
    'tagline',
    'short_bio',
    'full_bio',
    'interests',
    'activities',
    'preferences',
    'whatsapp_number',
    'zangi_number',
    'telegram_username',
    'contact_email',
    'hero_image_url',
    'portrait_image_url',
    'currency_rate_eur_fcfa',
    'min_hours_notice',
    'time_zone',
  ];

  for (const key of fields) {
    if (body[key] !== undefined) {
      (allowed as Record<string, unknown>)[key] = body[key];
    }
  }

  const updated = await updateSiteSettings(allowed);
  revalidatePath('/', 'layout');
  return NextResponse.json({ settings: updated });
}
