import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateBookingReference(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let ref = 'REN-';
  for (let i = 0; i < 6; i++) {
    ref += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return ref;
}

export function formatFCFA(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0
  }).format(amount) + ' FCFA';
}

export function formatEUR(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount);
}

export function formatDateFrench(dateString: string): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(date);
}

export function buildBookingMessage(params: {
  bookingReference: string;
  clientName: string;
  country: string;
  bookingDate: string;
  bookingTime: string;
  durationLabel: string;
  amountEUR: number;
}): string {
  return [
    "Bonjour, je viens d'effectuer une demande de réservation sur votre site.",
    "",
    `Référence : ${params.bookingReference}`,
    `Nom : ${params.clientName}`,
    `Pays : ${params.country}`,
    `Date : ${params.bookingDate}`,
    `Heure : ${params.bookingTime}`,
    `Durée : ${params.durationLabel}`,
    `Montant : ${formatEUR(params.amountEUR)}`,
    "",
    "J'ai transmis mon justificatif de paiement sur le site.",
    "Je vous contacte pour le suivi de ma demande.",
    "",
    "Merci."
  ].join('\n');
}

export function buildTelegramLink(telegramUsername: string, message: string): string {
  const cleanUser = telegramUsername.replace(/^@/, '').trim();
  return `https://t.me/${cleanUser}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppLink(params: {
  whatsappNumber: string;
  bookingReference: string;
  clientName: string;
  country: string;
  bookingDate: string;
  bookingTime: string;
  durationLabel: string;
  amountEUR: number;
  amountFCFA?: number;
}): string {
  const cleanedPhone = params.whatsappNumber.replace(/[^0-9]/g, '');
  const message = buildBookingMessage(params);
  return `https://wa.me/${cleanedPhone}?text=${encodeURIComponent(message)}`;
}
