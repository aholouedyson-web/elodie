import { NextResponse } from 'next/server';
import { getTestimonials, addTestimonial } from '@/lib/dataStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  const list = await getTestimonials(true);
  return NextResponse.json(list);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.client_name || !body.comment) {
      return NextResponse.json({ error: 'Champs obligatoires manquants.' }, { status: 400 });
    }

    const newTestimonial = await addTestimonial({
      client_name: body.client_name,
      country: body.country || 'France',
      rating: Math.max(1, Math.min(5, Number(body.rating) || 5)),
      comment: body.comment
    });

    return NextResponse.json({ testimonial: newTestimonial });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 });
  }
}
