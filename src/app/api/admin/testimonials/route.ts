import { NextResponse } from 'next/server';
import { getTestimonials } from '@/lib/dataStore';
import { isAdminAuthenticated } from '@/lib/auth';

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  const list = await getTestimonials(false);
  return NextResponse.json(list);
}
