'use client';

import { Suspense } from 'react';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { EUROPEAN_COUNTRIES } from '@/lib/constants';
import { PricingFormula } from '@/types';
import { formatEUR } from '@/lib/utils';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  User, 
  Globe, 
  MessageCircle, 
  Mail, 
  FileText, 
  ArrowRight, 
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';

// Inner component that uses useSearchParams
function BookingForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialDurationParam = searchParams.get('duration');

  const [pricingList, setPricingList] = useState<PricingFormula[]>([]);
  const [selectedDuration, setSelectedDuration] = useState<number>(60);
  
  // Form fields
  const [clientName, setClientName] = useState('');
  const [selectedCountry, setSelectedCountry] = useState(EUROPEAN_COUNTRIES[0].name);
  const [dialCode, setDialCode] = useState(EUROPEAN_COUNTRIES[0].dial_code);
  const [whatsappPhone, setWhatsappPhone] = useState('');
  const [email, setEmail] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('15:00');
  const [clientNotes, setClientNotes] = useState('');

  // Conflict & loading state
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [slotChecking, setSlotChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Load pricing from API
  useEffect(() => {
    async function fetchPricing() {
      try {
        const res = await fetch('/api/pricing');
        const data: PricingFormula[] = await res.json();
        setPricingList(data);
        if (initialDurationParam) {
          const match = data.find(p => p.duration_minutes === parseInt(initialDurationParam));
          if (match) setSelectedDuration(match.duration_minutes);
        } else if (data.length > 0) {
          setSelectedDuration(data[1]?.duration_minutes || data[0].duration_minutes);
        }
      } catch (err) {
        console.error('Failed to fetch pricing', err);
      }
    }
    fetchPricing();
  }, [initialDurationParam]);

  // Set default min date (tomorrow)
  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yyyy = tomorrow.getFullYear();
    const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const dd = String(tomorrow.getDate()).padStart(2, '0');
    setBookingDate(`${yyyy}-${mm}-${dd}`);
  }, []);

  // Update dial code on country change
  const handleCountryChange = (countryName: string) => {
    setSelectedCountry(countryName);
    const country = EUROPEAN_COUNTRIES.find(c => c.name === countryName);
    if (country) {
      setDialCode(country.dial_code);
    }
  };

  // Check available slots when date changes
  useEffect(() => {
    if (!bookingDate) return;

    async function checkSlots() {
      setSlotChecking(true);
      try {
        const res = await fetch(`/api/bookings/available-slots?date=${bookingDate}&duration=${selectedDuration}`);
        const data = await res.json();
        if (data.availableSlots) {
          setAvailableSlots(data.availableSlots);
          if (!data.availableSlots.includes(bookingTime) && data.availableSlots.length > 0) {
            setBookingTime(data.availableSlots[0]);
          }
        }
      } catch (err) {
        console.error('Failed to check slots', err);
      } finally {
        setSlotChecking(false);
      }
    }

    checkSlots();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingDate, selectedDuration]);

  // Current pricing item
  const selectedPricing = pricingList.find(p => p.duration_minutes === selectedDuration) || {
    duration_minutes: selectedDuration,
    duration_label: `${selectedDuration} Minutes`,
    price_fcfa: 10000,
    price_eur: 15
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!clientName.trim()) {
      setErrorMessage('Veuillez renseigner votre nom ou prénom.');
      return;
    }

    if (!whatsappPhone.trim()) {
      setErrorMessage('Veuillez renseigner votre numéro WhatsApp.');
      return;
    }

    if (!bookingDate) {
      setErrorMessage('Veuillez sélectionner une date.');
      return;
    }

    if (!bookingTime) {
      setErrorMessage('Veuillez sélectionner une heure.');
      return;
    }

    setSubmitting(true);

    try {
      const fullPhone = dialCode + whatsappPhone.replace(/^0+/, '');

      const payload = {
        client_name: clientName.trim(),
        country: selectedCountry,
        whatsapp_number: fullPhone,
        email: email.trim() || undefined,
        booking_date: bookingDate,
        booking_time: bookingTime,
        duration_minutes: selectedPricing.duration_minutes,
        duration_label: selectedPricing.duration_label,
        amount_fcfa: selectedPricing.price_fcfa,
        amount_eur: selectedPricing.price_eur,
        client_notes: clientNotes.trim() || undefined
      };

      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error || 'Erreur lors de la réservation.');
      }

      // Rediriger vers l'étape de paiement et justificatif
      router.push(`/paiement/${result.booking.id}`);
    } catch (err: unknown) {
      const e = err as Error;
      setErrorMessage(e.message || "Une erreur est survenue lors de l'enregistrement.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 bg-white">
      
      {/* Header */}
      <div className="text-center space-y-3">
        <span className="text-rose-600 text-xs tracking-[0.25em] uppercase font-semibold">
          Étape 1 sur 2
        </span>
        <h1 className="text-3xl sm:text-5xl font-serif font-light text-zinc-900">
          Demande de Réservation
        </h1>
        <p className="text-zinc-600 text-xs sm:text-sm max-w-xl mx-auto font-light">
          Renseignez vos coordonnées et choisissez votre créneau. Vous pourrez ensuite joindre votre justificatif et finaliser votre demande.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-10">
        
        {/* 1. CHOIX DE LA FORMULE ET DE LA DURÉE */}
        <div className="p-6 sm:p-8 rounded-3xl bg-rose-50/40 border border-rose-100 space-y-6">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-rose-100 border border-rose-200 text-rose-700 flex items-center justify-center font-bold text-xs">
              1
            </div>
            <h2 className="text-lg font-serif text-zinc-900 font-medium">
              Choisissez la durée du rendez-vous
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {pricingList.map((formula) => {
              const isSelected = selectedDuration === formula.duration_minutes;
              return (
                <div
                  key={formula.id}
                  onClick={() => setSelectedDuration(formula.duration_minutes)}
                  className={`p-4 rounded-2xl cursor-pointer transition-all border text-center ${
                    isSelected
                      ? 'bg-rose-600 border-rose-600 text-white shadow-sm'
                      : 'bg-white border-rose-100 text-zinc-700 hover:border-rose-300'
                  }`}
                >
                  <p className="font-serif font-medium text-sm sm:text-base">{formula.duration_label}</p>
                  <p className={`font-bold text-base sm:text-lg mt-1 ${isSelected ? 'text-white' : 'text-rose-600'}`}>
                    {formatEUR(formula.price_eur)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. SÉLECTION DE LA DATE ET DE L'HEURE */}
        <div className="p-6 sm:p-8 rounded-3xl bg-rose-50/40 border border-rose-100 space-y-6">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-rose-100 border border-rose-200 text-rose-700 flex items-center justify-center font-bold text-xs">
              2
            </div>
            <h2 className="text-lg font-serif text-zinc-900 font-medium">
              Date &amp; Heure souhaitées
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs text-zinc-600 font-medium flex items-center space-x-2">
                <CalendarIcon className="w-3.5 h-3.5 text-rose-500" />
                <span>Date de la rencontre</span>
              </label>
              <input
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm focus:outline-none focus:border-rose-500"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs text-zinc-600 font-medium flex items-center space-x-2">
                <Clock className="w-3.5 h-3.5 text-rose-500" />
                <span>Heure du rendez-vous</span>
              </label>
              
              {slotChecking ? (
                <div className="text-xs text-zinc-500 py-3">Vérification des disponibilités...</div>
              ) : availableSlots.length > 0 ? (
                <select
                  value={bookingTime}
                  onChange={(e) => setBookingTime(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm focus:outline-none focus:border-rose-500"
                >
                  {availableSlots.map(slot => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="time"
                  value={bookingTime}
                  onChange={(e) => setBookingTime(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm focus:outline-none focus:border-rose-500"
                  required
                />
              )}
            </div>
          </div>
        </div>

        {/* 3. COORDONNÉES PERSONNELLES */}
        <div className="p-6 sm:p-8 rounded-3xl bg-rose-50/40 border border-rose-100 space-y-6">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-rose-100 border border-rose-200 text-rose-700 flex items-center justify-center font-bold text-xs">
              3
            </div>
            <h2 className="text-lg font-serif text-zinc-900 font-medium">
              Vos Coordonnées (Discrétion absolue)
            </h2>
          </div>

          <div className="space-y-4">
            
            {/* Nom / Pseudonyme */}
            <div className="space-y-1.5">
              <label className="text-xs text-zinc-600 font-medium flex items-center space-x-2">
                <User className="w-3.5 h-3.5 text-rose-500" />
                <span>Nom ou Prénom</span>
              </label>
              <input
                type="text"
                placeholder="Ex : Marc Dupont ou M. Laurent"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm focus:outline-none focus:border-rose-500 placeholder:text-zinc-400"
                required
              />
            </div>

            {/* Pays & Contact */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs text-zinc-600 font-medium flex items-center space-x-2">
                  <Globe className="w-3.5 h-3.5 text-rose-500" />
                  <span>Pays de résidence</span>
                </label>
                <select
                  value={selectedCountry}
                  onChange={(e) => handleCountryChange(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm focus:outline-none focus:border-rose-500"
                >
                  {EUROPEAN_COUNTRIES.map((c) => (
                    <option key={c.code} value={c.name}>
                      {c.flag} {c.name} ({c.dial_code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-zinc-600 font-medium flex items-center space-x-2">
                  <MessageCircle className="w-3.5 h-3.5 text-rose-500" />
                  <span>Numéro de téléphone</span>
                </label>
                <div className="flex">
                  <span className="px-3 py-3 bg-rose-50 text-zinc-700 rounded-l-xl text-sm border-y border-l border-rose-200 font-mono">
                    {dialCode}
                  </span>
                  <input
                    type="tel"
                    placeholder="6 12 34 56 78"
                    value={whatsappPhone}
                    onChange={(e) => setWhatsappPhone(e.target.value)}
                    className="flex-1 px-4 py-3 rounded-r-xl bg-white border border-rose-200 text-zinc-900 text-sm focus:outline-none focus:border-rose-500 font-mono placeholder:text-zinc-400"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Email (facultatif) */}
            <div className="space-y-1.5">
              <label className="text-xs text-zinc-600 font-medium flex items-center space-x-2">
                <Mail className="w-3.5 h-3.5 text-zinc-500" />
                <span>Adresse e-mail (facultative)</span>
              </label>
              <input
                type="email"
                placeholder="votre-email@exemple.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm focus:outline-none focus:border-rose-500 placeholder:text-zinc-400"
              />
            </div>

            {/* Commentaire facultatif */}
            <div className="space-y-1.5">
              <label className="text-xs text-zinc-600 font-medium flex items-center space-x-2">
                <FileText className="w-3.5 h-3.5 text-zinc-500" />
                <span>Commentaire ou préférence (facultatif)</span>
              </label>
              <textarea
                rows={3}
                placeholder="Précisez un lieu souhaité, une attente particulière ou un renseignement..."
                value={clientNotes}
                onChange={(e) => setClientNotes(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm focus:outline-none focus:border-rose-500 placeholder:text-zinc-400 resize-none"
              />
            </div>

          </div>
        </div>

        {/* 4. RÉCAPITULATIF & SOUMISSION */}
        <div className="p-6 sm:p-8 rounded-3xl bg-rose-50/70 border border-rose-200 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-rose-200 pb-6">
            <div>
              <p className="text-xs text-zinc-500 uppercase tracking-wider">Montant total de la formule</p>
              <p className="text-3xl font-serif text-zinc-900 font-medium mt-1">
                {pricingList.length > 0 ? formatEUR(selectedPricing.price_eur) : '—'}
              </p>
            </div>

            <div className="flex items-center space-x-2 text-xs text-rose-700 bg-white border border-rose-200 px-3.5 py-2 rounded-full">
              <ShieldCheck className="w-4 h-4 text-rose-500" />
              <span>Paiement sécurisé avec justificatif</span>
            </div>
          </div>

          {errorMessage && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start space-x-3 text-red-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="space-y-3">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-base shadow-sm transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <span>{submitting ? 'Enregistrement en cours...' : 'Continuer vers le Paiement & Justificatif'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <p className="text-center text-[11px] text-zinc-500">
              En soumettant cette demande, vous acceptez nos conditions d&apos;échange respectueuses et notre politique de confidentialité.
            </p>
          </div>
        </div>

      </form>
    </div>
  );
}

// Page wrapper with Suspense boundary (required for useSearchParams in Next.js 15)
export default function BookingPage() {
  return (
    <Suspense fallback={
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-zinc-400 text-sm">Chargement du formulaire de réservation...</p>
      </div>
    }>
      <BookingForm />
    </Suspense>
  );
}
