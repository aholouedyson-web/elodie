import { NextResponse } from 'next/server';
import { getPricing, savePricing } from '@/lib/dataStore';
import { cookies } from 'next/headers';
import { PricingFormula } from '@/types';

export async function POST(request: Request) {
  const cookieStore = await cookies();
  if (cookieStore.get('admin_session')?.value !== 'authenticated') {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  const body = await request.json();
  const currentPricing = await getPricing();

  const newFormula: PricingFormula = {
    id: `prc-${Date.now()}`,
    duration_minutes: Number(body.duration_minutes),
    duration_label: body.duration_label,
    price_fcfa: Number(body.price_fcfa),
    price_eur: Number(body.price_eur),
    is_popular: false,
    is_active: true,
    display_order: currentPricing.length + 1
  };

  const updated = [...currentPricing, newFormula];
  await savePricing(updated);

  return NextResponse.json({ pricing: updated });
}

export async function DELETE(request: Request) {
  const cookieStore = await cookies();
  if (cookieStore.get('admin_session')?.value !== 'authenticated') {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  const currentPricing = await getPricing();
  const updated = currentPricing.filter(p => p.id !== id);
  await savePricing(updated);

  return NextResponse.json({ pricing: updated });
}
