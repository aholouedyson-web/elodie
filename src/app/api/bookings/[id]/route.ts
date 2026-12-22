import { NextResponse } from 'next/server';
import { getBookingByReferenceOrId } from '@/lib/dataStore';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const booking = await getBookingByReferenceOrId(id);

  if (!booking) {
    return NextResponse.json({ error: 'Réservation introuvable.' }, { status: 404 });
  }

  return NextResponse.json({ booking });
}
