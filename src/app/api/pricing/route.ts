import { NextResponse } from 'next/server';
import { getPricing } from '@/lib/dataStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  const pricing = await getPricing();
  return NextResponse.json(pricing);
}
