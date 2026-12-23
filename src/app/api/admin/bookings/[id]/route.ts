import { NextResponse } from 'next/server';
import { updateBookingStatus } from '@/lib/dataStore';
import { isAdminAuthenticated } from '@/lib/auth';
import { BookingStatus } from '@/types';

const ALLOWED_STATUSES: BookingStatus[] = [
  'pending_proof',
  'proof_received',
  'under_verification',
  'payment_verified',
  'payment_rejected',
  'booking_confirmed',
  'booking_cancelled',
];

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();

  if (!ALLOWED_STATUSES.includes(body.status)) {
    return NextResponse.json({ error: 'Statut de réservation invalide.' }, { status: 400 });
  }

  const updated = await updateBookingStatus(id, body.status, body.admin_notes);
  if (!updated) {
    return NextResponse.json({ error: 'Réservation non trouvée.' }, { status: 404 });
  }

  return NextResponse.json({ booking: updated });
}
