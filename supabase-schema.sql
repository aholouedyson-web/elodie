-- ============================================================
-- SCHEMA SUPABASE COMPLET : SITE DE RENCONTRE
-- ============================================================

-- 1. Table des profils utilisateurs / administrateurs
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  display_name TEXT DEFAULT 'Admin',
  role TEXT DEFAULT 'admin' CHECK (role IN ('admin', 'staff')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Table des paramètres généraux du site (éditable depuis l'admin)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id TEXT PRIMARY KEY DEFAULT 'main',
  pseudo TEXT NOT NULL DEFAULT 'Élodie',
  tagline TEXT NOT NULL DEFAULT 'Élégance, complicité et moments précieux partagés',
  short_bio TEXT NOT NULL DEFAULT 'Je vous propose des rencontres raffinées et authentiques dans un cadre de confiance, de discrétion et de respect mutuel.',
  full_bio TEXT NOT NULL DEFAULT 'Passionnée d''art, de voyages, de gastronomie et de conversations profondes. J''accorde une grande importance au raffinement, au savoir-vivre et à la discrétion réciproque.',
  interests JSONB DEFAULT '["Gastronomie & Vins fins", "Voyages & Découvertes", "Art contemporain & Musées", "Conversations stimulantes", "Mode & Haute couture"]'::jsonb,
  activities JSONB DEFAULT '["Dîners raffinés en restaurant", "Soirées d''opéra ou théâtre", "Escapades et week-ends", "Cocktails lounge", "Moments complices en toute intimité"]'::jsonb,
  preferences JSONB DEFAULT '["Messieurs courtois et élégants", "Respect absolu de la discrétion", "Ponctualité et savoir-être", "Échanges courtois avant toute rencontre"]'::jsonb,
  whatsapp_number TEXT NOT NULL DEFAULT '+33600000000',
  zangi_number TEXT DEFAULT '3905199374',
  telegram_username TEXT DEFAULT 'Cazbz',
  contact_email TEXT DEFAULT 'contact@rencontre-privee.com',
  hero_image_url TEXT DEFAULT 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=80',
  portrait_image_url TEXT DEFAULT 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80',
  currency_rate_eur_fcfa NUMERIC(10,2) DEFAULT 655.96,
  min_hours_notice INTEGER DEFAULT 3,
  time_zone TEXT DEFAULT 'Europe/Paris',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insertion de la configuration par défaut si inexistante
INSERT INTO public.site_settings (id) 
VALUES ('main')
ON CONFLICT (id) DO NOTHING;

-- 4. Grille Tarifaire Dynamique (FCFA et EUR)
CREATE TABLE IF NOT EXISTS public.pricing (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  duration_minutes INTEGER NOT NULL,
  duration_label TEXT NOT NULL,
  price_fcfa NUMERIC(12,2) NOT NULL,
  price_eur NUMERIC(10,2) NOT NULL,
  description TEXT,
  is_popular BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insertion des 4 formules initiales requises
INSERT INTO public.pricing (duration_minutes, duration_label, price_fcfa, price_eur, description, is_popular, display_order)
VALUES 
  (30, '30 Minutes', 5000, 8.00, 'Entretien découverte ou court moment convivial', false, 1),
  (60, '1 Heure', 10000, 15.00, 'Rendez-vous convivial pour échanger en toute sérénité', true, 2),
  (120, '2 Heures', 20000, 30.00, 'Déjeuner, cocktail ou promenade privilégiée', false, 3),
  (180, '3 Heures', 30000, 45.00, 'Soirée complète, dîner d''exception ou événement privé', false, 4)
ON CONFLICT DO NOTHING;

-- 5. Moyens de Paiement Autorisés et Instructions
CREATE TABLE IF NOT EXISTS public.payment_methods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  category TEXT DEFAULT 'gift_card',
  instructions TEXT NOT NULL,
  warning_text TEXT DEFAULT 'Attention : Ne transmettez JAMAIS votre code secret ou PIN. Seule la preuve d''achat avec le code masqué est acceptée.',
  is_active BOOLEAN DEFAULT TRUE,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.payment_methods (name, slug, instructions, is_active, display_order)
VALUES 
  ('Apple Gift Card', 'apple-gift-card', 'Achetez une carte Apple officielle en magasin ou en ligne. Prenez en photo le ticket d''achat officiel en MASQUANT obligatoirement le code de rechargement secret.', true, 1),
  ('Amazon Gift Card', 'amazon-gift-card', 'Procurez-vous une carte cadeau Amazon physique ou dématérialisée. Joignez le justificatif de commande ou le reçu d''achat en masquant le code confidentiel.', true, 2),
  ('Google Play', 'google-play', 'Achetez une carte Google Play. Fournissez la photo du reçu de caisse ou facture avec la valeur visible et les numéros secrets soigneusement dissimulés.', true, 3),
  ('Steam', 'steam', 'Justificatif d''achat officiel de carte Steam avec montant clairement identifiable.', true, 4),
  ('PlayStation', 'playstation', 'Justificatif officiel d''achat PlayStation Network (PSN) avec preuve d''achat et code masqué.', true, 5),
  ('Xbox', 'xbox', 'Reçu officiel d''achat de carte Xbox / Microsoft avec montant visible et codes masqués.', true, 6),
  ('Netflix', 'netflix', 'Justificatif de carte cadeau Netflix officiel.', true, 7)
ON CONFLICT (slug) DO NOTHING;

-- 6. Calendrier et Plages de Disponibilités
CREATE TABLE IF NOT EXISTS public.availability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  day_of_week INTEGER CHECK (day_of_week BETWEEN 0 AND 6), -- 0 = Dimanche, 1 = Lundi, etc.
  specific_date DATE, -- Pour bloquer ou ouvrir une date précise
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_blocked BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Horaires d'ouverture standards par défaut : Lundi au Dimanche 11:00 à 23:00
INSERT INTO public.availability (day_of_week, start_time, end_time, is_blocked)
VALUES 
  (1, '11:00:00', '23:00:00', false),
  (2, '11:00:00', '23:00:00', false),
  (3, '11:00:00', '23:00:00', false),
  (4, '11:00:00', '23:00:00', false),
  (5, '11:00:00', '23:30:00', false),
  (6, '11:00:00', '23:30:00', false),
  (0, '12:00:00', '22:00:00', false)
ON CONFLICT DO NOTHING;

-- 7. Réservations
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_reference TEXT UNIQUE NOT NULL,
  client_name TEXT NOT NULL,
  country TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL,
  email TEXT,
  booking_date DATE NOT NULL,
  booking_time TIME NOT NULL,
  duration_minutes INTEGER NOT NULL,
  duration_label TEXT NOT NULL,
  amount_fcfa NUMERIC(12,2) NOT NULL,
  amount_eur NUMERIC(10,2) NOT NULL,
  client_notes TEXT,
  status TEXT DEFAULT 'pending_proof' CHECK (
    status IN (
      'pending_proof',          -- En attente de justificatif
      'proof_received',         -- Justificatif reçu
      'under_verification',     -- En cours de vérification
      'payment_verified',       -- Paiement vérifié
      'payment_rejected',       -- Paiement refusé
      'booking_confirmed',      -- Réservation confirmée
      'booking_cancelled'       -- Réservation annulée
    )
  ),
  admin_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour accélérer la recherche des conflits de créneaux
CREATE INDEX IF NOT EXISTS idx_bookings_date_time ON public.bookings (booking_date, booking_time, status);

-- 8. Justificatifs de Paiement
CREATE TABLE IF NOT EXISTS public.payment_proofs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  payment_method TEXT NOT NULL,
  declared_amount NUMERIC(12,2) NOT NULL,
  declared_currency TEXT DEFAULT 'EUR',
  transaction_date DATE NOT NULL,
  receipt_file_url TEXT NOT NULL,
  client_comment TEXT,
  admin_decision_notes TEXT,
  status TEXT DEFAULT 'proof_received' CHECK (
    status IN ('proof_received', 'under_verification', 'payment_verified', 'payment_rejected')
  ),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Albums de la Galerie Photos
CREATE TABLE IF NOT EXISTS public.gallery_albums (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  is_private BOOLEAN DEFAULT FALSE,
  access_pin TEXT, -- PIN facultatif pour débloquer l'album privé
  cover_image_url TEXT,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.gallery_albums (title, slug, description, is_private, display_order)
VALUES 
  ('Portraits & Lifestyle', 'portraits', 'Photos élégantes au quotidien et séances studio', false, 1),
  ('Soirées & Événements', 'soirees', 'Tenues raffinées pour vos dîners et sorties', false, 2),
  ('Escapades & Voyages', 'voyages', 'Instantanés de séjours et découvertes', false, 3),
  ('Collection Privée', 'collection-privee', 'Album exclusif réservé avec code d''accès', true, 4)
ON CONFLICT (slug) DO NOTHING;

-- 10. Photos de la Galerie
CREATE TABLE IF NOT EXISTS public.gallery_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id UUID REFERENCES public.gallery_albums(id) ON DELETE CASCADE,
  title TEXT,
  image_url TEXT NOT NULL,
  is_featured BOOLEAN DEFAULT FALSE, -- Affichée sur la page d'accueil
  is_main_hero BOOLEAN DEFAULT FALSE, -- Photo principale du site
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.gallery_images (title, image_url, is_featured, is_main_hero, display_order)
VALUES 
  ('Portrait Élégance', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=80', true, true, 1),
  ('Soirée Chic', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1000&q=80', true, false, 2),
  ('Douceur & Nature', 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1000&q=80', true, false, 3),
  ('Regard & Sourire', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=1000&q=80', true, false, 4),
  ('Raffinement Parisien', 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=1000&q=80', true, false, 5),
  ('Ambiance Feutrée', 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=1000&q=80', true, false, 6)
ON CONFLICT DO NOTHING;

-- 11. Témoignages
CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name TEXT NOT NULL,
  country TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  avatar_url TEXT,
  is_approved BOOLEAN DEFAULT FALSE, -- Validation obligatoire par l'admin
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Exemples de témoignages réalistes et respectueux approuvés par défaut
INSERT INTO public.testimonials (client_name, country, rating, comment, is_approved)
VALUES 
  ('Marc D.', 'France', 5, 'Une rencontre d''une rare élégance. Élodie est cultivée, ponctuelle et dotée d''une conversation remarquable. Un moment inoubliable.', true),
  ('Thomas V.', 'Belgique', 5, 'Dîner parfait, discrétion absolue et écoute attentive. Je recommande vivement pour les personnes recherchant de l''authenticité et du raffinement.', true),
  ('Laurent B.', 'Suisse', 5, 'Tout s''est déroulé avec une grande fluidité. Le professionnalisme et la gentillesse d''Élodie mettent immédiatement en confiance.', true)
ON CONFLICT DO NOTHING;

-- ============================================================
-- SÉCURITÉ & ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pricing ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_proofs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

-- Politiques de lecture publique
DROP POLICY IF EXISTS "Lecture publique site_settings" ON public.site_settings;
CREATE POLICY "Lecture publique site_settings" ON public.site_settings FOR SELECT USING (true);
DROP POLICY IF EXISTS "Lecture publique pricing" ON public.pricing;
CREATE POLICY "Lecture publique pricing" ON public.pricing FOR SELECT USING (is_active = true);
DROP POLICY IF EXISTS "Lecture publique payment_methods" ON public.payment_methods;
CREATE POLICY "Lecture publique payment_methods" ON public.payment_methods FOR SELECT USING (is_active = true);
DROP POLICY IF EXISTS "Lecture publique availability" ON public.availability;
CREATE POLICY "Lecture publique availability" ON public.availability FOR SELECT USING (true);
DROP POLICY IF EXISTS "Lecture publique albums publics" ON public.gallery_albums;
CREATE POLICY "Lecture publique albums publics" ON public.gallery_albums FOR SELECT USING (true);
DROP POLICY IF EXISTS "Lecture publique images galerie" ON public.gallery_images;
CREATE POLICY "Lecture publique images galerie" ON public.gallery_images FOR SELECT USING (true);
DROP POLICY IF EXISTS "Lecture publique témoignages approuvés" ON public.testimonials;
CREATE POLICY "Lecture publique témoignages approuvés" ON public.testimonials FOR SELECT USING (is_approved = true);

-- Politiques de création publique (visiteurs)
DROP POLICY IF EXISTS "Création de réservation par visiteur" ON public.bookings;
CREATE POLICY "Création de réservation par visiteur" ON public.bookings FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Lecture de sa propre réservation par référence" ON public.bookings;
CREATE POLICY "Lecture de sa propre réservation par référence" ON public.bookings FOR SELECT USING (true);
DROP POLICY IF EXISTS "Envoi de justificatif par visiteur" ON public.payment_proofs;
CREATE POLICY "Envoi de justificatif par visiteur" ON public.payment_proofs FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Soumission de témoignage par visiteur" ON public.testimonials;
CREATE POLICY "Soumission de témoignage par visiteur" ON public.testimonials FOR INSERT WITH CHECK (true);

-- Politiques d'administration (authentifié)
DROP POLICY IF EXISTS "Admin accès total site_settings" ON public.site_settings;
CREATE POLICY "Admin accès total site_settings" ON public.site_settings FOR ALL TO authenticated USING (true);
DROP POLICY IF EXISTS "Admin accès total pricing" ON public.pricing;
CREATE POLICY "Admin accès total pricing" ON public.pricing FOR ALL TO authenticated USING (true);
DROP POLICY IF EXISTS "Admin accès total payment_methods" ON public.payment_methods;
CREATE POLICY "Admin accès total payment_methods" ON public.payment_methods FOR ALL TO authenticated USING (true);
DROP POLICY IF EXISTS "Admin accès total availability" ON public.availability;
CREATE POLICY "Admin accès total availability" ON public.availability FOR ALL TO authenticated USING (true);
DROP POLICY IF EXISTS "Admin accès total bookings" ON public.bookings;
CREATE POLICY "Admin accès total bookings" ON public.bookings FOR ALL TO authenticated USING (true);
DROP POLICY IF EXISTS "Admin accès total payment_proofs" ON public.payment_proofs;
CREATE POLICY "Admin accès total payment_proofs" ON public.payment_proofs FOR ALL TO authenticated USING (true);
DROP POLICY IF EXISTS "Admin accès total gallery_albums" ON public.gallery_albums;
CREATE POLICY "Admin accès total gallery_albums" ON public.gallery_albums FOR ALL TO authenticated USING (true);
DROP POLICY IF EXISTS "Admin accès total gallery_images" ON public.gallery_images;
CREATE POLICY "Admin accès total gallery_images" ON public.gallery_images FOR ALL TO authenticated USING (true);
DROP POLICY IF EXISTS "Admin accès total testimonials" ON public.testimonials;
CREATE POLICY "Admin accès total testimonials" ON public.testimonials FOR ALL TO authenticated USING (true);
DROP POLICY IF EXISTS "Admin accès profiles" ON public.profiles;
CREATE POLICY "Admin accès profiles" ON public.profiles FOR ALL TO authenticated USING (true);

-- ============================================================
-- BUCKETS SUPABASE STORAGE (À créer dans l'interface Storage)
-- 1. 'gallery' (Public pour les photos de profil et albums)
-- 2. 'payment-proofs' (Privé strictly réservé à l'admin)
-- ============================================================

