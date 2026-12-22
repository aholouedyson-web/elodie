import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { updateSiteSettings } from '@/lib/dataStore';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
  const cookieStore = await cookies();
  if (cookieStore.get('admin_session')?.value !== 'authenticated') {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  const body = await request.json();
  const updated = await updateSiteSettings(body);
  revalidatePath('/', 'layout');
  return NextResponse.json({ settings: updated });
}
