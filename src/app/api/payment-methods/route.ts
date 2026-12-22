import { NextResponse } from 'next/server';
import { getPaymentMethods } from '@/lib/dataStore';

export async function GET() {
  const methods = await getPaymentMethods();
  return NextResponse.json(methods.filter(m => m.is_active));
}
