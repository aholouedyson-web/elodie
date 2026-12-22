import { NextResponse } from 'next/server';
import { createBooking, getBookings } from '@/lib/dataStore';
import { generateBookingReference } from '@/lib/utils';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      client_name,
      country,
      whatsapp_number,
      email,
      booking_date,
      booking_time,
      duration_minutes,
      duration_label,
      amount_fcfa,
      amount_eur,
      client_notes
    } = body;

    if (!client_name || !whatsapp_number || !booking_date || !booking_time) {
      return NextResponse.json({ error: 'Champs obligatoires manquants.' }, { status: 400 });
    }

    // Double-booking prevention check
    const existingBookings = await getBookings();
    const conflict = existingBookings.find(b => 
      b.booking_date === booking_date &&
      b.booking_time.slice(0, 5) === booking_time.slice(0, 5) &&
      b.status !== 'booking_cancelled' &&
      b.status !== 'payment_rejected'
    );

    if (conflict) {
      return NextResponse.json({ 
        error: 'Ce créneau horaire vient d’être réservé. Veuillez choisir un autre horaire.' 
      }, { status: 409 });
    }

    const booking_reference = generateBookingReference();

    const newBooking = await createBooking({
      booking_reference,
      client_name,
      country,
      whatsapp_number,
      email,
      booking_date,
      booking_time,
      duration_minutes: Number(duration_minutes) || 60,
      duration_label: duration_label || '1 Heure',
      amount_fcfa: Number(amount_fcfa) || 10000,
      amount_eur: Number(amount_eur) || 15,
      client_notes,
      status: 'pending_proof'
    });

    return NextResponse.json({ booking: newBooking }, { status: 201 });
  } catch (err: unknown) {
    const e = err as Error;
    return NextResponse.json({ error: e.message || 'Erreur lors de la réservation' }, { status: 500 });
  }
}
