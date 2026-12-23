import { NextResponse } from 'next/server';
import { getBookings } from '@/lib/dataStore';
import { isAdminAuthenticated } from '@/lib/auth';

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  const bookings = await getBookings();
  return NextResponse.json(bookings);
}
