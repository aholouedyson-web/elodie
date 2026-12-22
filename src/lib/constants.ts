import { EuropeanCountry, PricingFormula, PaymentMethod, SiteSettings } from '@/types';

export const EUROPEAN_COUNTRIES: EuropeanCountry[] = [
  { name: 'France', code: 'FR', dial_code: '+33', flag: '🇫🇷', priority: true },
  { name: 'Belgique', code: 'BE', dial_code: '+32', flag: '🇧🇪', priority: true },
  { name: 'Suisse', code: 'CH', dial_code: '+41', flag: '🇨🇭', priority: true },
  { name: 'Luxembourg', code: 'LU', dial_code: '+352', flag: '🇱🇺', priority: true },
  { name: 'Allemagne', code: 'DE', dial_code: '+49', flag: '🇩🇪', priority: true },
  { name: 'Espagne', code: 'ES', dial_code: '+34', flag: '🇪🇸', priority: true },
  { name: 'Italie', code: 'IT', dial_code: '+39', flag: '🇮🇹', priority: true },
  { name: 'Pays-Bas', code: 'NL', dial_code: '+31', flag: '🇳🇱', priority: true },
  { name: 'Portugal', code: 'PT', dial_code: '+351', flag: '🇵🇹', priority: true },
  { name: 'Royaume-Uni', code: 'GB', dial_code: '+44', flag: '🇬🇧', priority: false },
  { name: 'Monaco', code: 'MC', dial_code: '+377', flag: '🇲🇨', priority: false },
  { name: 'Autriche', code: 'AT', dial_code: '+43', flag: '🇦🇹', priority: false },
  { name: 'Autre pays', code: 'OTHER', dial_code: '+', flag: '🌐', priority: false },
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 'main',
  pseudo: 'Élodie',
  tagline: 'Élégance, complicité et moments précieux partagés',
  short_bio: 'Je vous propose des rencontres raffinées et authentiques dans un cadre de confiance, de discrétion absolue et de respect mutuel.',
  full_bio: 'Passionnée d’art, d’architecture, de haute gastronomie et de voyages à travers les capitales européennes. J’apprécie les échanges stimulants, le raffinement et la courtoisie. Chaque rencontre est pensée comme une parenthèse enchantée loin du tumulte quotidien.',
  interests: [
    'Haute Gastronomie & Dégustations',
    'Art Contemporain & Galeries',
    'Opéra, Théâtre & Musique classique',
    'Voyages & Hôtellerie de luxe',
    'Conversations profondes & Philosophie'
  ],
  activities: [
    'Dîners intimes dans des établissements prestigieux',
    'Soirées d’exception et événements culturels',
    'Cocktails lounge et terrasses panoramiques',
    'Escapades et week-ends de charme',
    'Moments de détente et complicité privilégiée'
  ],
  preferences: [
    'Gentlemen respectueux et attentionnés',
    'Ponctualité et savoir-vivre irréprochable',
    'Discrétion totale garantie et réciproque',
    'Échanges courtois préalables à tout rendez-vous'
  ],
  whatsapp_number: '+33612345678',
  zangi_number: '3905199374',
  telegram_username: 'Cazbz',
  contact_email: 'contact@elodie-rencontre.com',
  hero_image_url: '/uploads/gallery/WhatsApp Image 2026-12-14 at 09.57.19.jpeg',
  portrait_image_url: '/uploads/gallery/WhatsApp Image 2026-12-14 at 09.57.20.jpeg',
  currency_rate_eur_fcfa: 655.96,
  min_hours_notice: 3,
  time_zone: 'Europe/Paris'
};

export const INITIAL_PRICING: PricingFormula[] = [
  {
    id: '1',
    duration_minutes: 60,
    duration_label: '1 Heure',
    price_fcfa: 32798,
    price_eur: 50,
    description: 'Rencontre d’une heure',
    is_popular: false,
    is_active: true,
    display_order: 1
  },
  {
    id: '2',
    duration_minutes: 120,
    duration_label: '2 Heures',
    price_fcfa: 65596,
    price_eur: 100,
    description: 'Rencontre de deux heures',
    is_popular: true,
    is_active: true,
    display_order: 2
  },
  {
    id: '3',
    duration_minutes: 180,
    duration_label: '3 Heures',
    price_fcfa: 98394,
    price_eur: 150,
    description: 'Rencontre de trois heures',
    is_popular: false,
    is_active: true,
    display_order: 3
  },
  {
    id: '4',
    duration_minutes: 1440,
    duration_label: 'Journée',
    price_fcfa: 163990,
    price_eur: 250,
    description: 'Rencontre sur une journée',
    is_popular: false,
    is_active: true,
    display_order: 4
  },
  {
    id: '5',
    duration_minutes: 720,
    duration_label: 'Nuit',
    price_fcfa: 196788,
    price_eur: 300,
    description: 'Rencontre pour une nuit',
    is_popular: false,
    is_active: true,
    display_order: 5
  },
  {
    id: '6',
    duration_minutes: 2880,
    duration_label: 'Weekend',
    price_fcfa: 262384,
    price_eur: 400,
    description: 'Rencontre pour un weekend',
    is_popular: false,
    is_active: true,
    display_order: 6
  }
];

export const INITIAL_PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: '1',
    name: 'Apple Gift Card',
    slug: 'apple-gift-card',
    category: 'gift_card',
    instructions: 'Achetez une carte Apple officielle en magasin ou en ligne. Joignez le ticket de caisse officiel ou la facture d’achat en masquant obligatoirement le code secret.',
    warning_text: 'IMPORTANT : Ne divulguez jamais le code PIN / code secret. Seul le reçu d’achat est demandé pour vérification préalable.',
    is_active: true,
    display_order: 1
  },
  {
    id: '2',
    name: 'Amazon Gift Card',
    slug: 'amazon-gift-card',
    category: 'gift_card',
    instructions: 'Fournissez le reçu de commande officiel d’une carte cadeau Amazon. Veillez à ce que le montant et la date soient bien lisibles.',
    warning_text: 'IMPORTANT : Le code de rédemption doit être entièrement masqué avant transmission.',
    is_active: true,
    display_order: 2
  },
  {
    id: '3',
    name: 'Google Play',
    slug: 'google-play',
    category: 'gift_card',
    instructions: 'Reçu d’achat certifié de carte Google Play en euro. Photo nette du ticket avec numéros confidentiels cachés.',
    warning_text: 'IMPORTANT : Ne jamais envoyer de carte décachetée avec code secret visible.',
    is_active: true,
    display_order: 3
  },
  {
    id: '4',
    name: 'Steam Gift Card',
    slug: 'steam',
    category: 'gift_card',
    instructions: 'Justificatif officiel d’achat physique ou en ligne de carte Steam avec preuve de débit.',
    warning_text: 'IMPORTANT : Masquez les caractères de recharge.',
    is_active: true,
    display_order: 4
  },
  {
    id: '5',
    name: 'PlayStation Store',
    slug: 'playstation',
    category: 'gift_card',
    instructions: 'Ticket de caisse officiel avec preuve d’achat de carte PlayStation Network.',
    warning_text: 'IMPORTANT : Code PIN masqué impérativement.',
    is_active: true,
    display_order: 5
  },
  {
    id: '6',
    name: 'Xbox / Microsoft',
    slug: 'xbox',
    category: 'gift_card',
    instructions: 'Preuve d’achat officielle de carte cadeau Xbox.',
    warning_text: 'IMPORTANT : Ne transmettez aucun numéro de série confidentiel.',
    is_active: true,
    display_order: 6
  },
  {
    id: '7',
    name: 'Netflix',
    slug: 'netflix',
    category: 'gift_card',
    instructions: 'Justificatif d’achat d’abonnement cadeau Netflix.',
    warning_text: 'IMPORTANT : Code de recharge obligatoirement dissimulé.',
    is_active: true,
    display_order: 7
  }
];

export const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending_proof: { label: 'En attente de justificatif', color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  proof_received: { label: 'Justificatif reçu', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  under_verification: { label: 'En cours de vérification', color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  payment_verified: { label: 'Paiement vérifié', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  payment_rejected: { label: 'Paiement refusé', color: 'bg-red-500/10 text-red-400 border-red-500/20' },
  booking_confirmed: { label: 'Réservation confirmée', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
  booking_cancelled: { label: 'Réservation annulée', color: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20' },
};
