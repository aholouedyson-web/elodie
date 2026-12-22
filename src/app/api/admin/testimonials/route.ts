import { NextResponse } from 'next/server';
import { getTestimonials } from '@/lib/dataStore';
import { cookies } from 'next/headers';

export async function GET() {
  const cookieStore = await cookies();
  if (cookieStore.get('admin_session')?.value !== 'authenticated') {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  const list = await getTestimonials(false); // Récupère tous les avis, même non validés
  return NextResponse.json(list);
}
