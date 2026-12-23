import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  getBookings,
  getPricing,
  getPaymentMethods,
  getGalleryImages,
  getGalleryAlbums,
  getTestimonials,
  getSiteSettings,
} from '@/lib/dataStore';
import { isAdminAuthenticated } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  const [
    bookings,
    pricing,
    paymentMethods,
    images,
    albums,
    testimonials,
    settings,
  ] = await Promise.all([
    getBookings(),
    getPricing(),
    getPaymentMethods(),
    getGalleryImages(),
    getGalleryAlbums(),
    getTestimonials(false),
    getSiteSettings(),
  ]);

  return NextResponse.json({
    bookings,
    pricing,
    paymentMethods,
    images,
    albums,
    testimonials,
    settings,
  });
}
