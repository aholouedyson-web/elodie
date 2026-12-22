import { NextResponse } from 'next/server';
import { updateBookingStatus } from '@/lib/dataStore';
import { cookies } from 'next/headers';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const cookieStore = await cookies();
  if (cookieStore.get('admin_session')?.value !== 'authenticated') {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();

  const updated = await updateBookingStatus(id, body.status, body.admin_notes);
  if (!updated) {
    return NextResponse.json({ error: 'Réservation non trouvée.' }, { status: 404 });
  }

  return NextResponse.json({ booking: updated });
}
