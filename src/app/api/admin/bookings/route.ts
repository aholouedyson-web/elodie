import { NextResponse } from 'next/server';
import { getBookings } from '@/lib/dataStore';
import { cookies } from 'next/headers';

export async function GET() {
  const cookieStore = await cookies();
  if (cookieStore.get('admin_session')?.value !== 'authenticated') {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  const bookings = await getBookings();
  return NextResponse.json(bookings);
}
