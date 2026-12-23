import { NextResponse } from 'next/server';
import { getPricing, savePricing } from '@/lib/dataStore';
import { isAdminAuthenticated } from '@/lib/auth';
import { PricingFormula } from '@/types';

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  const body = await request.json();
  const durationMinutes = Number(body.duration_minutes);
  const priceEur = Number(body.price_eur);
  const durationLabel = String(body.duration_label || '').trim();

  if (!durationLabel || !Number.isFinite(durationMinutes) || durationMinutes <= 0 || !Number.isFinite(priceEur) || priceEur <= 0) {
    return NextResponse.json({ error: 'Données tarifaires invalides.' }, { status: 400 });
  }

  const currentPricing = await getPricing();

  const newFormula: PricingFormula = {
    id: `prc-${Date.now()}`,
    duration_minutes: durationMinutes,
    duration_label: durationLabel,
    price_fcfa: Number(body.price_fcfa) || Math.round(priceEur * 655.96),
    price_eur: priceEur,
    is_popular: false,
    is_active: true,
    display_order: currentPricing.length + 1
  };

  const updated = [...currentPricing, newFormula];
  await savePricing(updated);

  return NextResponse.json({ pricing: updated });
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  const currentPricing = await getPricing();
  const updated = currentPricing.filter(p => p.id !== id);
  await savePricing(updated);

  return NextResponse.json({ pricing: updated });
}
