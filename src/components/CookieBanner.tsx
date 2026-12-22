'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';

export default function CookieBanner() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookie_consent');
    if (!consent) {
      setShowBanner(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cookie_consent', 'accepted');
    setShowBanner(false);
  };

  const handleRefuse = () => {
    localStorage.setItem('cookie_consent', 'essential_only');
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 sm:p-6 bg-white/95 border-t border-rose-200 backdrop-blur-xl shadow-2xl animate-in slide-in-from-bottom duration-300">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-start space-x-3 text-xs text-zinc-600">
          <ShieldCheck className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Nous respectons votre vie privée. Ce site utilise uniquement des cookies techniques strictement indispensables à la gestion sécurisée de vos réservations, conformément au RGPD européen. Aucun traceur publicitaire n’est utilisé.{' '}
            <Link href="/politique-confidentialite" className="text-rose-600 underline hover:text-rose-500">
              En savoir plus sur notre politique
            </Link>.
          </p>
        </div>

        <div className="flex items-center space-x-3 shrink-0 w-full md:w-auto justify-end">
          <button
            onClick={handleRefuse}
            className="px-4 py-2 rounded-lg text-xs font-medium text-zinc-600 hover:text-zinc-900 border border-rose-200 hover:border-rose-300 transition-colors"
          >
            Nécessaires uniquement
          </button>
          <button
            onClick={handleAccept}
            className="px-5 py-2 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white transition-colors shadow-sm"
          >
            Accepter tout
          </button>
        </div>
      </div>
    </div>
  );
}
