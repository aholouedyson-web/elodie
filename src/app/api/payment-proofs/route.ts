import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { addPaymentProof, getBookingByReferenceOrId } from '@/lib/dataStore';
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';

const ALLOWED_PROOF_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp', 'jfif', 'pdf']);
const ALLOWED_PROOF_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'application/pdf',
]);
const MAX_PROOF_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    
    const booking_id = formData.get('booking_id') as string;
    const payment_method = String(formData.get('payment_method') || '').trim().slice(0, 80);
    const declared_amount = Number(formData.get('declared_amount')) || 0;
    const transaction_date = (formData.get('transaction_date') as string) || new Date().toISOString().split('T')[0];
    const client_comment = String(formData.get('client_comment') || '').trim().slice(0, 500);
    const file = formData.get('receipt_file') as File | null;

    if (!booking_id || !file || !payment_method) {
      return NextResponse.json({ error: 'Fichier, moyen de paiement et identifiant de réservation requis.' }, { status: 400 });
    }

    if (file.size <= 0 || file.size > MAX_PROOF_BYTES) {
      return NextResponse.json({ error: 'Fichier invalide ou trop volumineux (max 10 Mo).' }, { status: 400 });
    }

    const fileExt = (file.name.split('.').pop() || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!ALLOWED_PROOF_EXTS.has(fileExt) || (file.type && !ALLOWED_PROOF_MIMES.has(file.type.toLowerCase()))) {
      return NextResponse.json({ error: 'Format de fichier non autorisé (JPG, PNG, WEBP ou PDF uniquement).' }, { status: 400 });
    }

    const booking = await getBookingByReferenceOrId(booking_id);
    if (!booking) {
      return NextResponse.json({ error: 'Réservation introuvable.' }, { status: 404 });
    }

    if (booking.status === 'booking_cancelled' || booking.status === 'payment_rejected') {
      return NextResponse.json({ error: 'Cette réservation n’accepte plus de justificatif.' }, { status: 400 });
    }

    let receipt_file_url = '';
    const safeRef = booking.booking_reference.replace(/[^a-zA-Z0-9_-]/g, '');

    // Si Supabase Storage est configuré, on upload dans le bucket privé 'payment-proofs'
    if (isSupabaseAdminConfigured && supabaseAdmin) {
      try {
        const fileName = `${safeRef}-${Date.now()}.${fileExt}`;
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

      const fileName = `${safeRef}-${Date.now()}.${fileExt}`;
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
