export type BookingStatus = 
  | 'pending_proof'        // En attente de justificatif
  | 'proof_received'       // Justificatif reçu
  | 'under_verification'   // En cours de vérification
  | 'payment_verified'     // Paiement vérifié
  | 'payment_rejected'     // Paiement refusé
  | 'booking_confirmed'    // Réservation confirmée
  | 'booking_cancelled';   // Réservation annulée

export interface Booking {
  id: string;
  booking_reference: string;
  client_name: string;
  country: string;
  whatsapp_number: string;
  email?: string;
  booking_date: string; // YYYY-MM-DD
  booking_time: string; // HH:mm
  duration_minutes: number;
  duration_label: string;
  amount_fcfa: number;
  amount_eur: number;
  client_notes?: string;
  status: BookingStatus;
  admin_notes?: string;
  created_at: string;
  updated_at: string;
  payment_proof?: PaymentProof;
}

export interface PricingFormula {
  id: string;
  duration_minutes: number;
  duration_label: string;
  price_fcfa: number;
  price_eur: number;
  description?: string;
  is_popular: boolean;
  is_active: boolean;
  display_order: number;
}

export interface PaymentMethod {
  id: string;
  name: string;
  slug: string;
  category: string;
  instructions: string;
  warning_text: string;
  is_active: boolean;
  display_order: number;
}

export interface PaymentProof {
  id: string;
  booking_id: string;
  payment_method: string;
  declared_amount: number;
  declared_currency: string;
  transaction_date: string;
  receipt_file_url: string;
  client_comment?: string;
  admin_decision_notes?: string;
  status: 'proof_received' | 'under_verification' | 'payment_verified' | 'payment_rejected';
  verified_at?: string;
  created_at: string;
}

export interface GalleryAlbum {
  id: string;
  title: string;
  slug: string;
  description?: string;
  is_private: boolean;
  access_pin?: string;
  cover_image_url?: string;
  display_order: number;
  images?: GalleryImage[];
}

export interface GalleryImage {
  id: string;
  album_id?: string;
  title?: string;
  image_url: string;
  is_featured: boolean;
  is_main_hero: boolean;
  display_order: number;
  created_at: string;
}

export interface Testimonial {
  id: string;
  client_name: string;
  country: string;
  rating: number; // 1 to 5
  comment: string;
  avatar_url?: string;
  is_approved: boolean;
  created_at: string;
}

export interface SiteSettings {
  id: string;
  pseudo: string;
  tagline: string;
  short_bio: string;
  full_bio: string;
  interests: string[];
  activities: string[];
  preferences: string[];
  whatsapp_number: string;
  zangi_number?: string;
  telegram_username?: string;
  contact_email: string;
  hero_image_url: string;
  portrait_image_url: string;
  currency_rate_eur_fcfa: number;
  min_hours_notice: number;
  time_zone: string;
}

export interface EuropeanCountry {
  name: string;
  code: string;
  dial_code: string;
  flag: string;
  priority: boolean;
}
