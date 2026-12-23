import { NextResponse } from 'next/server';
import { createBooking, getBookings, getPricing } from '@/lib/dataStore';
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
      client_notes
    } = body;

    if (!client_name || !whatsapp_number || !booking_date || !booking_time) {
      return NextResponse.json({ error: 'Champs obligatoires manquants.' }, { status: 400 });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(booking_date))) {
      return NextResponse.json({ error: 'Format de date invalide.' }, { status: 400 });
    }

    const todayStr = new Date().toISOString().split('T')[0];
    if (String(booking_date) < todayStr) {
      return NextResponse.json({ error: 'Impossible de réserver une date passée.' }, { status: 400 });
    }

    if (!/^\d{2}:\d{2}(:\d{2})?$/.test(String(booking_time))) {
      return NextResponse.json({ error: 'Format d’heure invalide.' }, { status: 400 });
    }

    // Authoritative server-side pricing lookup (never trust client-submitted amounts)
    const pricingList = await getPricing();
    const requestedMinutes = Number(duration_minutes);
    const matchedFormula = pricingList.find(
      (p) => p.is_active && Number(p.duration_minutes) === requestedMinutes
    );

    if (!matchedFormula) {
      return NextResponse.json(
        { error: 'Formule tarifaire invalide ou indisponible.' },
        { status: 400 }
      );
    }

    // Double-booking prevention check
    const existingBookings = await getBookings();
    const conflict = existingBookings.find(b => 
      b.booking_date === booking_date &&
      b.booking_time.slice(0, 5) === String(booking_time).slice(0, 5) &&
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
      client_name: String(client_name).trim().slice(0, 120),
      country: String(country || 'France').trim().slice(0, 80),
      whatsapp_number: String(whatsapp_number).trim().slice(0, 32),
      email: email ? String(email).trim().slice(0, 160) : undefined,
      booking_date,
      booking_time: String(booking_time).slice(0, 5),
      duration_minutes: matchedFormula.duration_minutes,
      duration_label: matchedFormula.duration_label,
      amount_fcfa: matchedFormula.price_fcfa,
      amount_eur: matchedFormula.price_eur,
      client_notes: client_notes ? String(client_notes).trim().slice(0, 1000) : undefined,
      status: 'pending_proof'
    });

    return NextResponse.json({ booking: newBooking }, { status: 201 });
  } catch (err: unknown) {
    const e = err as Error;
    return NextResponse.json({ error: e.message || 'Erreur lors de la réservation' }, { status: 500 });
  }
}
