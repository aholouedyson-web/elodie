import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { addPaymentProof, getBookingByReferenceOrId } from '@/lib/dataStore';
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    
    const booking_id = formData.get('booking_id') as string;
    const payment_method = formData.get('payment_method') as string;
    const declared_amount = Number(formData.get('declared_amount')) || 0;
    const transaction_date = (formData.get('transaction_date') as string) || new Date().toISOString().split('T')[0];
    const client_comment = (formData.get('client_comment') as string) || '';
    const file = formData.get('receipt_file') as File | null;

    if (!booking_id || !file) {
      return NextResponse.json({ error: 'Fichier et identifiant de réservation requis.' }, { status: 400 });
    }

    const booking = await getBookingByReferenceOrId(booking_id);
    if (!booking) {
      return NextResponse.json({ error: 'Réservation introuvable.' }, { status: 404 });
    }

    let receipt_file_url = '';

    // Si Supabase Storage est configuré, on upload dans le bucket privé 'payment-proofs'
    if (isSupabaseAdminConfigured && supabaseAdmin) {
      try {
        const fileExt = file.name.split('.').pop() || 'jpg';
        const fileName = `${booking.booking_reference}-${Date.now()}.${fileExt}`;
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const { data, error } = await supabaseAdmin.storage
          .from('payment-proofs')
          .upload(fileName, buffer, { contentType: file.type });

        if (data && !error) {
          const { data: publicData } = supabaseAdmin.storage
            .from('payment-proofs')
            .getPublicUrl(fileName);
          receipt_file_url = publicData.publicUrl;
        }
      } catch (e) {
        console.error('Supabase upload fallback', e);
      }
    }

    // Fallback stockage local sous public/uploads/proofs
    if (!receipt_file_url) {
      const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'proofs');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const fileExt = file.name.split('.').pop() || 'jpg';
      const fileName = `${booking.booking_reference}-${Date.now()}.${fileExt}`;
      const filePath = path.join(uploadDir, fileName);

      const arrayBuffer = await file.arrayBuffer();
      fs.writeFileSync(filePath, Buffer.from(arrayBuffer));

      receipt_file_url = `/uploads/proofs/${fileName}`;
    }

    const proof = await addPaymentProof({
      booking_id: booking.id,
      payment_method,
      declared_amount,
      declared_currency: 'EUR',
      transaction_date,
      receipt_file_url,
      client_comment,
      status: 'proof_received'
    });

    return NextResponse.json({ proof }, { status: 201 });
  } catch (err: unknown) {
    const e = err as Error;
    return NextResponse.json({ error: e.message || 'Erreur téléversement' }, { status: 500 });
  }
}
