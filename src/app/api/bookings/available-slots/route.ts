import { NextResponse } from 'next/server';
import { getBookings } from '@/lib/dataStore';

const ALL_STANDARD_SLOTS = [
  '11:00', '12:00', '13:00', '14:00', '15:00', 
  '16:00', '17:00', '18:00', '19:00', '20:00', 
  '21:00', '22:00', '23:00'
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date');

  if (!date) {
    return NextResponse.json({ availableSlots: ALL_STANDARD_SLOTS });
  }

  const allBookings = await getBookings();
  
  // Filtrer les réservations actives pour ce jour qui bloquent le créneau
  const bookedOnDate = allBookings.filter(b => 
    b.booking_date === date && 
    b.status !== 'booking_cancelled' && 
    b.status !== 'payment_rejected'
  );

  const bookedTimes = new Set(bookedOnDate.map(b => b.booking_time.slice(0, 5)));

  const availableSlots = ALL_STANDARD_SLOTS.filter(slot => !bookedTimes.has(slot));

  return NextResponse.json({ availableSlots });
}
