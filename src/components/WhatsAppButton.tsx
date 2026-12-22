'use client';

import { MessageCircle } from 'lucide-react';

interface WhatsAppButtonProps {
  whatsappNumber?: string;
  pseudo?: string;
}

export default function WhatsAppButton({
  whatsappNumber = '+33612345678',
  pseudo = 'Élodie'
}: WhatsAppButtonProps) {
  const cleanedPhone = whatsappNumber.replace(/[^0-9]/g, '');
  const defaultMessage = `Bonjour ${pseudo}, je vous contacte depuis votre site internet.`;

  return (
    <div className="fixed bottom-6 right-6 z-40 flex items-center group">
      <span className="hidden sm:inline-block mr-3 px-3.5 py-1.5 rounded-full bg-zinc-900/90 text-white text-xs font-light shadow-xl border border-zinc-800 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
        Discuter sur WhatsApp
      </span>
      <a
        href={`https://wa.me/${cleanedPhone}?text=${encodeURIComponent(defaultMessage)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contacter sur WhatsApp"
        className="relative flex items-center justify-center w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white shadow-[0_4px_25px_rgba(16,185,129,0.4)] hover:shadow-[0_4px_30px_rgba(16,185,129,0.6)] transition-all transform hover:scale-110 active:scale-95"
      >
        <span className="absolute w-full h-full rounded-full bg-emerald-400 animate-ping opacity-25"></span>
        <MessageCircle className="w-7 h-7 fill-current" />
      </a>
    </div>
  );
}
