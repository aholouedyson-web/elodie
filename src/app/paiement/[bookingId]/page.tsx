'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { Booking, PaymentMethod } from '@/types';
import { formatEUR, formatDateFrench } from '@/lib/utils';
import { 
  Upload, 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  FileText, 
  AlertTriangle,
  CreditCard,
  Calendar,
  Lock
} from 'lucide-react';

export default function PaymentInstructionsPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedMethod, setSelectedMethod] = useState<string>('');
  const [declaredAmount, setDeclaredAmount] = useState<number>(0);
  const [transactionDate, setTransactionDate] = useState<string>('');
  const [clientComment, setClientComment] = useState<string>('');
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const resBooking = await fetch(`/api/bookings/${resolvedParams.bookingId}`);
        const bookingData = await resBooking.json();
        if (bookingData.booking) {
          setBooking(bookingData.booking);
          setDeclaredAmount(bookingData.booking.amount_eur);
        }

        const resMethods = await fetch('/api/payment-methods');
        const methodsData = await resMethods.json();
        setPaymentMethods(methodsData);
        if (methodsData.length > 0) {
          setSelectedMethod(methodsData[0].name);
        }

        const today = new Date().toISOString().split('T')[0];
        setTransactionDate(today);
      } catch (err) {
        console.error('Error loading payment data', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [resolvedParams.bookingId]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      if (selected.type.startsWith('image/')) {
        setFilePreview(URL.createObjectURL(selected));
      } else {
        setFilePreview('');
      }
    }
  };

  const handleProofSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!file) {
      setErrorMsg('Veuillez joindre la photo ou le PDF de votre justificatif d’achat.');
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('booking_id', resolvedParams.bookingId);
      formData.append('payment_method', selectedMethod);
      formData.append('declared_amount', declaredAmount.toString());
      formData.append('transaction_date', transactionDate);
      formData.append('client_comment', clientComment);
      formData.append('receipt_file', file);

      const res = await fetch('/api/payment-proofs', {
        method: 'POST',
        body: formData
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.error || 'Erreur lors de l’envoi du justificatif.');
      }

      // Rediriger vers la confirmation avec le bouton WhatsApp Click-to-Chat
      router.push(`/confirmation/${resolvedParams.bookingId}`);
    } catch (err: unknown) {
      const e = err as Error;
      setErrorMsg(e.message || 'Une erreur est survenue.');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center text-zinc-500 text-sm">
        Chargement des instructions de paiement...
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <p className="text-red-600">Réservation introuvable ou expirée.</p>
        <button
          onClick={() => router.push('/reserver')}
          className="px-6 py-2.5 rounded-full bg-rose-600 text-white text-xs font-semibold"
        >
          Nouvelle réservation
        </button>
      </div>
    );
  }

  const activeMethod = paymentMethods.find(m => m.name === selectedMethod);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10 bg-white">
      
      {/* Header & Step */}
      <div className="text-center space-y-2">
        <span className="text-rose-600 text-xs tracking-[0.25em] uppercase font-semibold">
          Étape 2 sur 2
        </span>
        <h1 className="text-3xl sm:text-4xl font-serif font-light text-zinc-900">
          Instructions &amp; Justificatif de Paiement
        </h1>
        <p className="text-zinc-600 text-xs sm:text-sm font-light">
          Réf : <span className="text-rose-600 font-mono font-medium">{booking.booking_reference}</span>
        </p>
      </div>

      {/* Recap Banner */}
      <div className="p-6 rounded-2xl bg-rose-50/60 border border-rose-200 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <p className="text-xs text-zinc-600">Rendez-vous pour {booking.client_name} ({booking.country})</p>
          <p className="text-zinc-900 font-medium text-sm">
            {formatDateFrench(booking.booking_date)} à {booking.booking_time} • {booking.duration_label}
          </p>
        </div>
        <div className="text-center sm:text-right">
          <p className="text-xs text-zinc-500">Montant correspondant</p>
          <p className="text-2xl font-serif text-rose-600 font-medium">{formatEUR(booking.amount_eur)}</p>
        </div>
      </div>

      {/* PAYMENT METHODS SELECTOR & INSTRUCTIONS */}
      <div className="p-6 sm:p-8 rounded-3xl bg-rose-50/40 border border-rose-100 space-y-6">
        <h2 className="text-lg font-serif text-zinc-900 font-medium flex items-center space-x-2">
          <CreditCard className="w-5 h-5 text-rose-500" />
          <span>1. Choisissez votre moyen de règlement autorisé</span>
        </h2>

        {/* Buttons of methods */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {paymentMethods.map((m) => (
            <button
              type="button"
              key={m.id}
              onClick={() => setSelectedMethod(m.name)}
              className={`p-3.5 rounded-xl border text-left text-xs font-medium transition-all ${
                selectedMethod === m.name
                  ? 'bg-rose-600 border-rose-600 text-white shadow-sm'
                  : 'bg-white border-rose-200 text-zinc-700 hover:border-rose-300'
              }`}
            >
              {m.name}
            </button>
          ))}
        </div>

        {/* Selected Method Instructions */}
        {activeMethod && (
          <div className="p-5 rounded-2xl bg-white border border-rose-200 space-y-2">
            <p className="text-xs text-rose-600 font-semibold uppercase tracking-wider">
              Consignes pour {activeMethod.name} :
            </p>
            <p className="text-xs sm:text-sm text-zinc-700 font-light leading-relaxed">
              {activeMethod.instructions}
            </p>
            {activeMethod.warning_text && (
              <p className="text-xs text-rose-600 italic pt-1">
                {activeMethod.warning_text}
              </p>
            )}
          </div>
        )}
      </div>

      {/* PROOF UPLOAD FORM */}
      <form onSubmit={handleProofSubmit} className="p-6 sm:p-8 rounded-3xl bg-rose-50/40 border border-rose-100 space-y-6">
        <h2 className="text-lg font-serif text-zinc-900 font-medium flex items-center space-x-2">
          <Upload className="w-5 h-5 text-rose-500" />
          <span>2. Transmettez votre justificatif</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs text-zinc-700 font-medium">Montant déclaré (€ ou devise)</label>
            <input
              type="number"
              value={declaredAmount}
              onChange={(e) => setDeclaredAmount(parseFloat(e.target.value) || 0)}
              className="w-full px-4 py-3 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm focus:outline-none focus:border-rose-500 font-mono"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-zinc-700 font-medium">Date de l’opération</label>
            <input
              type="date"
              value={transactionDate}
              onChange={(e) => setTransactionDate(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm focus:outline-none focus:border-rose-500"
              required
            />
          </div>
        </div>

        {/* File upload zone */}
        <div className="space-y-2">
          <label className="text-xs text-zinc-700 font-medium">Fichier justificatif (Photo ou PDF)</label>
          <div className="relative border-2 border-dashed border-rose-200 hover:border-rose-400 rounded-2xl p-6 text-center bg-white cursor-pointer transition-colors">
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              required
            />
            <div className="flex flex-col items-center justify-center space-y-2 text-zinc-500">
              <Upload className="w-8 h-8 text-rose-500" />
              <p className="text-xs font-medium text-zinc-900">
                {file ? file.name : 'Cliquez pour sélectionner votre fichier ou glissez-le ici'}
              </p>
              <p className="text-[11px] text-zinc-500">Formats acceptés : JPG, PNG, PDF (Max 10 Mo)</p>
            </div>
          </div>
        </div>

        {/* Image preview */}
        {filePreview && (
          <div className="p-3 bg-white rounded-xl border border-rose-200 flex items-center space-x-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={filePreview} alt="Aperçu" className="w-16 h-16 object-cover rounded-lg" />
            <div className="text-xs">
              <p className="text-zinc-900 font-medium">Aperçu du justificatif</p>
              <p className="text-rose-600">Vérifiez bien que les codes secrets sont masqués !</p>
            </div>
          </div>
        )}

        {/* Optional Comment */}
        <div className="space-y-1.5">
          <label className="text-xs text-zinc-700 font-medium">Commentaire facultatif</label>
          <textarea
            rows={2}
            placeholder="Précision sur le ticket, l'enseigne ou l'heure d'achat..."
            value={clientComment}
            onChange={(e) => setClientComment(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm focus:outline-none focus:border-rose-500 resize-none placeholder:text-zinc-400"
          />
        </div>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
            {errorMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={uploading}
          className="w-full py-4 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-base shadow-sm transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
        >
          <span>{uploading ? 'Transmission en cours...' : 'Valider & Passer à la confirmation (Zangi / Telegram)'}</span>
          <ArrowRight className="w-5 h-5" />
        </button>

      </form>

    </div>
  );
}
