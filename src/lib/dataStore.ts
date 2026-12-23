import fs from 'fs';
import path from 'path';
import { 
  Booking, 
  PricingFormula, 
  PaymentMethod, 
  PaymentProof, 
  GalleryAlbum, 
  GalleryImage, 
  Testimonial, 
  SiteSettings 
} from '@/types';
import { 
  DEFAULT_SITE_SETTINGS, 
  INITIAL_PRICING, 
  INITIAL_PAYMENT_METHODS 
} from '@/lib/constants';
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'store.json');

interface LocalStoreData {
  siteSettings: SiteSettings;
  pricing: PricingFormula[];
  paymentMethods: PaymentMethod[];
  bookings: Booking[];
  paymentProofs: PaymentProof[];
  albums: GalleryAlbum[];
  galleryImages: GalleryImage[];
  testimonials: Testimonial[];
}

const DEFAULT_ALBUMS: GalleryAlbum[] = [
  {
    id: 'alb-1',
    title: 'Portraits & Lifestyle',
    slug: 'portraits',
    description: 'Moments d’élégance au naturel et séances studio',
    is_private: false,
    display_order: 1,
    cover_image_url: '/uploads/gallery/WhatsApp Image 2026-12-14 at 09.57.19.jpeg'
  },
  {
    id: 'alb-2',
    title: 'Soirées & Réceptions',
    slug: 'soirees',
    description: 'Tenues habillées pour vos dîners et événements chics',
    is_private: false,
    display_order: 2,
    cover_image_url: '/uploads/gallery/WhatsApp Image 2026-12-14 at 09.57.20.jpeg'
  },
  {
    id: 'alb-3',
    title: 'Escapades & Week-ends',
    slug: 'escapades',
    description: 'Voyages, hôtels d’exception et découvertes',
    is_private: false,
    display_order: 3,
    cover_image_url: '/uploads/gallery/WhatsApp Image 2026-12-14 at 09.57.22.jpeg'
  },
  {
    id: 'alb-4',
    title: 'Collection Privée',
    slug: 'privee',
    description: 'Galerie exclusive protégée par code secret',
    is_private: true,
    access_pin: '7788',
    display_order: 4,
    cover_image_url: '/uploads/gallery/WhatsApp Image 2026-12-14 at 09.57.26.jpeg'
  }
];

const DEFAULT_IMAGES: GalleryImage[] = [
  { id: 'img-1', album_id: 'alb-1', title: 'Portrait rose', image_url: '/uploads/gallery/WhatsApp Image 2026-12-14 at 09.57.19.jpeg', is_featured: true, is_main_hero: true, display_order: 1, created_at: new Date().toISOString() },
  { id: 'img-2', album_id: 'alb-1', title: 'Séance naturelle', image_url: '/uploads/gallery/WhatsApp Image 2026-12-14 at 09.57.20.jpeg', is_featured: true, is_main_hero: false, display_order: 2, created_at: new Date().toISOString() },
  { id: 'img-3', album_id: 'alb-2', title: 'Tenue de soirée', image_url: '/uploads/gallery/WhatsApp Image 2026-12-14 at 09.57.20 (1).jpeg', is_featured: true, is_main_hero: false, display_order: 3, created_at: new Date().toISOString() },
  { id: 'img-4', album_id: 'alb-2', title: 'Style du soir', image_url: '/uploads/gallery/WhatsApp Image 2026-12-14 at 09.57.20 (2).jpeg', is_featured: true, is_main_hero: false, display_order: 4, created_at: new Date().toISOString() },
  { id: 'img-5', album_id: 'alb-3', title: 'Moment spontané', image_url: '/uploads/gallery/WhatsApp Image 2026-12-14 at 09.57.22.jpeg', is_featured: true, is_main_hero: false, display_order: 5, created_at: new Date().toISOString() },
  { id: 'img-6', album_id: 'alb-4', title: 'Collection privée', image_url: '/uploads/gallery/WhatsApp Image 2026-12-14 at 09.57.23.jpeg', is_featured: false, is_main_hero: false, display_order: 6, created_at: new Date().toISOString() },
  { id: 'img-7', album_id: 'alb-4', title: 'Cliché exclusif', image_url: '/uploads/gallery/WhatsApp Image 2026-12-14 at 09.57.26.jpeg', is_featured: false, is_main_hero: false, display_order: 7, created_at: new Date().toISOString() }
];

const DEFAULT_TESTIMONIALS: Testimonial[] = [
  {
    id: 'test-1',
    client_name: 'Marc D.',
    country: 'France',
    rating: 5,
    comment: 'Une rencontre d’une rare élégance. Élodie est cultivée, chaleureuse et dotée d’une conversation remarquable. Une soirée inoubliable passée en toute confiance.',
    is_approved: true,
    created_at: new Date(Date.now() - 5 * 86400000).toISOString()
  },
  {
    id: 'test-2',
    client_name: 'Thomas V.',
    country: 'Belgique',
    rating: 5,
    comment: 'Dîner parfait à Bruxelles, discrétion absolue et écoute attentive. Je recommande vivement pour les gentlemen recherchant de l’authenticité et un savoir-être impeccable.',
    is_approved: true,
    created_at: new Date(Date.now() - 12 * 86400000).toISOString()
  },
  {
    id: 'test-3',
    client_name: 'Laurent B.',
    country: 'Suisse',
    rating: 5,
    comment: 'Tout s’est déroulé avec une grande fluidité. La courtoisie et le charme d’Élodie mettent immédiatement à l’aise. Une expérience haut de gamme à renouveler sans hésitation.',
    is_approved: true,
    created_at: new Date(Date.now() - 20 * 86400000).toISOString()
  }
];

const globalForStore = globalThis as unknown as {
  __localStoreCache?: { mtimeMs: number; data: LocalStoreData };
};

function getLocalData(): LocalStoreData {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const stat = fs.statSync(DATA_FILE);
      const cached = globalForStore.__localStoreCache;
      if (cached && cached.mtimeMs === stat.mtimeMs) {
        return cached.data;
      }
      const content = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(content) as LocalStoreData;
      globalForStore.__localStoreCache = { mtimeMs: stat.mtimeMs, data: parsed };
      return parsed;
    }
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch (err) {
    console.error('Error reading local data:', err);
  }

  const initial: LocalStoreData = {
    siteSettings: DEFAULT_SITE_SETTINGS,
    pricing: INITIAL_PRICING,
    paymentMethods: INITIAL_PAYMENT_METHODS,
    bookings: [],
    paymentProofs: [],
    albums: DEFAULT_ALBUMS,
    galleryImages: DEFAULT_IMAGES,
    testimonials: DEFAULT_TESTIMONIALS
  };

  saveLocalData(initial);
  return initial;
}

function saveLocalData(data: LocalStoreData) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
    const stat = fs.statSync(DATA_FILE);
    globalForStore.__localStoreCache = { mtimeMs: stat.mtimeMs, data };
  } catch (err) {
    console.error('Error writing local data:', err);
  }
}

// -------------------------------------------------------------
// EXPORTED DATA SERVICES
// -------------------------------------------------------------

export async function getSiteSettings(): Promise<SiteSettings> {
  if (isSupabaseAdminConfigured && supabaseAdmin) {
    try {
      const { data } = await supabaseAdmin.from('site_settings').select('*').eq('id', 'main').single();
      if (data) return data;
    } catch {}
  }
  return getLocalData().siteSettings;
}

export async function updateSiteSettings(settings: Partial<SiteSettings>): Promise<SiteSettings> {
  if (isSupabaseAdminConfigured && supabaseAdmin) {
    try {
      const { data } = await supabaseAdmin.from('site_settings').update(settings).eq('id', 'main').select().single();
      if (data) return data;
    } catch {}
  }
  const store = getLocalData();
  store.siteSettings = { ...store.siteSettings, ...settings };
  saveLocalData(store);
  return store.siteSettings;
}

export async function getPricing(): Promise<PricingFormula[]> {
  if (isSupabaseAdminConfigured && supabaseAdmin) {
    try {
      const { data } = await supabaseAdmin.from('pricing').select('*').order('display_order');
      if (data && data.length > 0) return data;
    } catch {}
  }
  return getLocalData().pricing;
}

export async function savePricing(pricingList: PricingFormula[]): Promise<PricingFormula[]> {
  if (isSupabaseAdminConfigured && supabaseAdmin) {
    try {
      await supabaseAdmin.from('pricing').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      const rows = pricingList.map(({ id: _id, ...rest }) => rest);
      const { data, error } = await supabaseAdmin.from('pricing').insert(rows).select().order('display_order');
      if (data && !error) return data;
    } catch {}
  }
  const store = getLocalData();
  store.pricing = pricingList;
  saveLocalData(store);
  return pricingList;
}

export async function getPaymentMethods(): Promise<PaymentMethod[]> {
  if (isSupabaseAdminConfigured && supabaseAdmin) {
    try {
      const { data } = await supabaseAdmin.from('payment_methods').select('*').order('display_order');
      if (data && data.length > 0) return data;
    } catch {}
  }
  return getLocalData().paymentMethods;
}

export async function savePaymentMethods(methods: PaymentMethod[]): Promise<PaymentMethod[]> {
  const store = getLocalData();
  store.paymentMethods = methods;
  saveLocalData(store);
  return methods;
}

export async function getBookings(): Promise<Booking[]> {
  if (isSupabaseAdminConfigured && supabaseAdmin) {
    try {
      const { data } = await supabaseAdmin
        .from('bookings')
        .select('*, payment_proofs(*)')
        .order('created_at', { ascending: false });

      if (data) {
        const enriched = await Promise.all(
          data.map(async (row: Booking & { payment_proofs?: PaymentProof[] }) => {
            const proofs = Array.isArray(row.payment_proofs) ? row.payment_proofs : [];
            const latestProof = proofs.length > 0 ? proofs[proofs.length - 1] : undefined;

            if (latestProof && latestProof.receipt_file_url) {
              const marker = '/payment-proofs/';
              const idx = latestProof.receipt_file_url.indexOf(marker);
              const storagePath = idx !== -1
                ? latestProof.receipt_file_url.slice(idx + marker.length).split('?')[0]
                : (!latestProof.receipt_file_url.startsWith('/') && !latestProof.receipt_file_url.startsWith('http')
                  ? latestProof.receipt_file_url
                  : null);

              if (storagePath && supabaseAdmin) {
                try {
                  const { data: signed } = await supabaseAdmin.storage
                    .from('payment-proofs')
                    .createSignedUrl(storagePath, 3600);
                  if (signed?.signedUrl) {
                    latestProof.receipt_file_url = signed.signedUrl;
                  }
                } catch {}
              }
            }

            const { payment_proofs: _ignored, ...bookingFields } = row;
            return {
              ...bookingFields,
              payment_proof: latestProof,
            } as Booking;
          })
        );
        return enriched;
      }
    } catch {}
  }
  const store = getLocalData();
  return store.bookings.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function getBookingByReferenceOrId(refOrId: string): Promise<Booking | null> {
  if (isSupabaseAdminConfigured && supabaseAdmin) {
    try {
      const { data } = await supabaseAdmin
        .from('bookings')
        .select('*')
        .or(`id.eq.${refOrId},booking_reference.eq.${refOrId}`)
        .single();
      if (data) return data;
    } catch {}
  }
  const store = getLocalData();
  return store.bookings.find(b => b.id === refOrId || b.booking_reference === refOrId) || null;
}

export async function createBooking(booking: Omit<Booking, 'id' | 'created_at' | 'updated_at'>): Promise<Booking> {
  if (isSupabaseAdminConfigured && supabaseAdmin) {
    try {
      const { data, error } = await supabaseAdmin.from('bookings').insert(booking).select().single();
      if (data && !error) return data;
    } catch {}
  }

  const newBooking: Booking = {
    ...booking,
    id: `book-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  const store = getLocalData();
  store.bookings.push(newBooking);
  saveLocalData(store);
  return newBooking;
}

export async function updateBookingStatus(
  bookingId: string, 
  status: Booking['status'], 
  adminNotes?: string
): Promise<Booking | null> {
  if (isSupabaseAdminConfigured && supabaseAdmin) {
    try {
      const { data } = await supabaseAdmin
        .from('bookings')
        .update({ status, admin_notes: adminNotes, updated_at: new Date().toISOString() })
        .eq('id', bookingId)
        .select()
        .single();
      if (data) return data;
    } catch {}
  }

  const store = getLocalData();
  const index = store.bookings.findIndex(b => b.id === bookingId);
  if (index === -1) return null;

  store.bookings[index].status = status;
  if (adminNotes !== undefined) store.bookings[index].admin_notes = adminNotes;
  store.bookings[index].updated_at = new Date().toISOString();
  saveLocalData(store);
  return store.bookings[index];
}

export async function addPaymentProof(proof: Omit<PaymentProof, 'id' | 'created_at'>): Promise<PaymentProof> {
  if (isSupabaseAdminConfigured && supabaseAdmin) {
    try {
      const { data, error } = await supabaseAdmin.from('payment_proofs').insert(proof).select().single();
      if (data && !error) {
        await supabaseAdmin
          .from('bookings')
          .update({ status: 'proof_received', updated_at: new Date().toISOString() })
          .eq('id', proof.booking_id);
        return data;
      }
    } catch {}
  }

  const newProof: PaymentProof = {
    ...proof,
    id: `proof-${Date.now()}`,
    created_at: new Date().toISOString()
  };

  const store = getLocalData();
  store.paymentProofs.push(newProof);

  // Mettre à jour le statut de la réservation liée
  const bookingIndex = store.bookings.findIndex(b => b.id === proof.booking_id);
  if (bookingIndex !== -1) {
    store.bookings[bookingIndex].status = 'proof_received';
    store.bookings[bookingIndex].payment_proof = newProof;
    store.bookings[bookingIndex].updated_at = new Date().toISOString();
  }

  saveLocalData(store);
  return newProof;
}

export async function getPaymentProofByBooking(bookingId: string): Promise<PaymentProof | null> {
  if (isSupabaseAdminConfigured && supabaseAdmin) {
    try {
      const { data } = await supabaseAdmin.from('payment_proofs').select('*').eq('booking_id', bookingId).single();
      if (data) return data;
    } catch {}
  }
  const store = getLocalData();
  return store.paymentProofs.find(p => p.booking_id === bookingId) || null;
}

export async function getGalleryAlbums(): Promise<GalleryAlbum[]> {
  if (isSupabaseAdminConfigured && supabaseAdmin) {
    try {
      const { data } = await supabaseAdmin.from('gallery_albums').select('*').order('display_order');
      if (data && data.length > 0) return data;
    } catch {}
  }
  const store = getLocalData();
  return store.albums;
}

export async function getGalleryImages(albumId?: string): Promise<GalleryImage[]> {
  if (isSupabaseAdminConfigured && supabaseAdmin) {
    try {
      let query = supabaseAdmin.from('gallery_images').select('*').order('display_order');
      if (albumId) query = query.eq('album_id', albumId);
      const { data } = await query;
      if (data) return data;
    } catch {}
  }
  const store = getLocalData();
  if (albumId) {
    return store.galleryImages.filter(img => img.album_id === albumId);
  }
  return store.galleryImages;
}

export async function addGalleryImage(image: Omit<GalleryImage, 'id' | 'created_at'>): Promise<GalleryImage> {
  if (isSupabaseAdminConfigured && supabaseAdmin) {
    try {
      const { data, error } = await supabaseAdmin.from('gallery_images').insert(image).select().single();
      if (data && !error) return data;
    } catch {}
  }
  const newImg: GalleryImage = {
    ...image,
    id: `img-${Date.now()}`,
    created_at: new Date().toISOString()
  };
  const store = getLocalData();
  store.galleryImages.push(newImg);
  saveLocalData(store);
  return newImg;
}

export async function deleteGalleryImage(id: string): Promise<boolean> {
  if (isSupabaseAdminConfigured && supabaseAdmin) {
    try {
      const { error } = await supabaseAdmin.from('gallery_images').delete().eq('id', id);
      if (!error) return true;
    } catch {}
  }
  const store = getLocalData();
  store.galleryImages = store.galleryImages.filter(img => img.id !== id);
  saveLocalData(store);
  return true;
}

export async function getTestimonials(approvedOnly = true): Promise<Testimonial[]> {
  if (isSupabaseAdminConfigured && supabaseAdmin) {
    try {
      let query = supabaseAdmin.from('testimonials').select('*').order('created_at', { ascending: false });
      if (approvedOnly) query = query.eq('is_approved', true);
      const { data } = await query;
      if (data) return data;
    } catch {}
  }
  const store = getLocalData();
  if (approvedOnly) {
    return store.testimonials.filter(t => t.is_approved);
  }
  return store.testimonials;
}

export async function addTestimonial(testimonial: Omit<Testimonial, 'id' | 'is_approved' | 'created_at'>): Promise<Testimonial> {
  if (isSupabaseAdminConfigured && supabaseAdmin) {
    try {
      const { data, error } = await supabaseAdmin
        .from('testimonials')
        .insert({ ...testimonial, is_approved: false })
        .select()
        .single();
      if (data && !error) return data;
    } catch {}
  }
  const newTestimonial: Testimonial = {
    ...testimonial,
    id: `test-${Date.now()}`,
    is_approved: false, // Par défaut nécessite validation admin
    created_at: new Date().toISOString()
  };

  const store = getLocalData();
  store.testimonials.push(newTestimonial);
  saveLocalData(store);
  return newTestimonial;
}

export async function updateTestimonialApproval(id: string, isApproved: boolean): Promise<boolean> {
  if (isSupabaseAdminConfigured && supabaseAdmin) {
    try {
      const { error } = await supabaseAdmin.from('testimonials').update({ is_approved: isApproved }).eq('id', id);
      if (!error) return true;
    } catch {}
  }
  const store = getLocalData();
  const item = store.testimonials.find(t => t.id === id);
  if (!item) return false;
  item.is_approved = isApproved;
  saveLocalData(store);
  return true;
}

export async function deleteTestimonial(id: string): Promise<boolean> {
  if (isSupabaseAdminConfigured && supabaseAdmin) {
    try {
      const { error } = await supabaseAdmin.from('testimonials').delete().eq('id', id);
      if (!error) return true;
    } catch {}
  }
  const store = getLocalData();
  store.testimonials = store.testimonials.filter(t => t.id !== id);
  saveLocalData(store);
  return true;
}
