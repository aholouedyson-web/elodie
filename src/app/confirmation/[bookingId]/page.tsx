'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { Booking, SiteSettings } from '@/types';
import { formatEUR, formatDateFrench, buildBookingMessage, buildTelegramLink } from '@/lib/utils';
import { 
  CheckCircle, 
  Send, 
  ShieldCheck, 
  ArrowLeft,
  Copy,
  Check,
  MessageSquare
} from 'lucide-react';

export default function BookingConfirmationPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const resolvedParams = use(params);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [copiedZangi, setCopiedZangi] = useState(false);

  useEffect(() => {
    async function loadConfirmation() {
      try {
        const [resBooking, resSettings] = await Promise.all([
          fetch(`/api/bookings/${resolvedParams.bookingId}`),
          fetch('/api/settings')
        ]);

        const bookingData = await resBooking.json();
        const settingsData = await resSettings.json();

        if (bookingData.booking) setBooking(bookingData.booking);
        if (settingsData) setSettings(settingsData);
      } catch (err) {
        console.error('Error loading confirmation', err);
      } finally {
        setLoading(false);
      }
    }
    loadConfirmation();
  }, [resolvedParams.bookingId]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center text-zinc-500 text-sm">
        Chargement de la confirmation...
      </div>
    );
  }

  if (!booking || !settings) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <p className="text-red-600">Réservation introuvable.</p>
        <Link href="/" className="px-6 py-2.5 rounded-full bg-rose-600 text-white text-xs font-semibold inline-block">
          Retour à l’accueil
        </Link>
      </div>
    );
  }

  const zangiNumber = settings.zangi_number || '3905199374';
  const telegramUsername = settings.telegram_username || 'Cazbz';

  const bookingMessage = buildBookingMessage({
    bookingReference: booking.booking_reference,
    clientName: booking.client_name,
    country: booking.country,
    bookingDate: formatDateFrench(booking.booking_date),
    bookingTime: booking.booking_time,
    durationLabel: booking.duration_label,
    amountEUR: booking.amount_eur
  });

  const telegramUrl = buildTelegramLink(telegramUsername, bookingMessage);

  const copyWithFallback = async (text: string) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  };

  const handleCopyMessage = async () => {
    try {
      await copyWithFallback(bookingMessage);
      setCopiedMsg(true);
      setTimeout(() => setCopiedMsg(false), 2500);
    } catch {
      // Fallback silent
    }
  };

  const handleCopyZangi = async () => {
    try {
      await copyWithFallback(zangiNumber);
      setCopiedZangi(true);
      setTimeout(() => setCopiedZangi(false), 2500);
    } catch {
      // Fallback silent
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-8 bg-white">
      
      {/* Success Badge */}
      <div className="text-center space-y-4">
        <div className="w-20 h-20 rounded-full bg-rose-50 border-2 border-rose-200 text-rose-600 flex items-center justify-center mx-auto shadow-sm">
          <CheckCircle className="w-10 h-10" />
        </div>
        
        <span className="text-xs text-rose-700 font-semibold uppercase tracking-widest bg-rose-50 px-3.5 py-1 rounded-full border border-rose-200">
          Demande Enregistrée avec Succès
        </span>

        <h1 className="text-3xl sm:text-4xl font-serif font-light text-zinc-900">
          Merci, {booking.client_name}
        </h1>

        <p className="text-zinc-600 text-xs sm:text-sm font-light max-w-lg mx-auto leading-relaxed">
          Votre demande de réservation ainsi que votre justificatif ont bien été enregistrés. Pour finaliser et assurer le suivi personnalisé de votre rendez-vous, envoyez votre message sur <strong className="text-zinc-900">Zangi</strong> ou <strong className="text-zinc-900">Telegram</strong>.
        </p>
      </div>

      {/* Recap Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-rose-50/40 border border-rose-200 space-y-5">
        <div className="flex items-center justify-between border-b border-rose-200 pb-4">
          <span className="text-xs text-zinc-500 uppercase tracking-wider">Référence Unique</span>
          <span className="text-base font-mono font-bold text-rose-600 bg-white px-3 py-1 rounded-lg border border-rose-200">
            {booking.booking_reference}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 text-xs">
          <div>
            <p className="text-zinc-500">Nom</p>
            <p className="text-zinc-900 font-medium mt-0.5">{booking.client_name}</p>
          </div>
          <div>
            <p className="text-zinc-500">Pays</p>
            <p className="text-zinc-900 font-medium mt-0.5">{booking.country}</p>
          </div>
          <div>
            <p className="text-zinc-500">Date &amp; Heure</p>
            <p className="text-zinc-900 font-medium mt-0.5">{formatDateFrench(booking.booking_date)} à {booking.booking_time}</p>
          </div>
          <div>
            <p className="text-zinc-500">Durée</p>
            <p className="text-zinc-900 font-medium mt-0.5">{booking.duration_label}</p>
          </div>
          <div>
            <p className="text-zinc-500">Montant total</p>
            <p className="text-rose-600 font-bold mt-0.5">{formatEUR(booking.amount_eur)}</p>
          </div>
          <div>
            <p className="text-zinc-500">Statut actuel</p>
            <p className="text-rose-600 font-medium mt-0.5">En cours de vérification</p>
          </div>
        </div>

        <div className="pt-2 border-t border-rose-200 text-[11px] text-zinc-500 flex items-center space-x-2">
          <ShieldCheck className="w-4 h-4 text-rose-500 shrink-0" />
          <span>La validation officielle sera confirmée par {settings.pseudo} après examen manuel indépendant.</span>
        </div>
      </div>

      {/* ZANGI & TELEGRAM ACTIONS */}
      <div className="space-y-5">
        {/* Option 1: Telegram */}
        <div className="space-y-2 text-center">
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-4 sm:py-5 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-base sm:text-lg shadow-sm transition-colors flex items-center justify-center space-x-3"
          >
            <Send className="w-6 h-6" />
            <span>ENVOYER SUR TELEGRAM (@{telegramUsername.replace(/^@/, '')})</span>
          </a>
          <p className="text-xs text-zinc-500 font-light">
            Ouvre directement Telegram sur <span className="text-sky-600 font-mono">@{telegramUsername.replace(/^@/, '')}</span> avec votre message pré-rempli.
          </p>
        </div>

        {/* Option 2: Zangi */}
        <div className="p-6 rounded-3xl bg-rose-50/50 border border-rose-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-zinc-500 uppercase tracking-wider">Ou contacter sur Zangi</p>
                <p className="text-xl font-mono font-bold text-zinc-900 tracking-wider">{zangiNumber}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyZangi}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-rose-50 border border-rose-200 text-xs font-medium text-zinc-800 flex items-center justify-center space-x-2 transition-colors"
            >
              {copiedZangi ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-rose-600" />}
              <span>{copiedZangi ? 'Numéro copié !' : 'Copier le numéro Zangi'}</span>
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-rose-200 text-xs text-zinc-700 font-mono whitespace-pre-line leading-relaxed">
            {bookingMessage}
          </div>

          <button
            type="button"
            onClick={handleCopyMessage}
            className="w-full py-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs sm:text-sm uppercase tracking-wider transition-colors flex items-center justify-center space-x-2"
          >
            {copiedMsg ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedMsg ? 'Message copié ! Collez-le sur Zangi' : 'Copier le message pour Zangi'}</span>
          </button>
        </div>
      </div>

      {/* Return home link */}
      <div className="text-center pt-4">
        <Link
          href="/"
          className="inline-flex items-center space-x-2 text-xs text-zinc-500 hover:text-rose-600 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Retourner à l’accueil</span>
        </Link>
      </div>

    </div>
  );
}
