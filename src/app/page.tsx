import Link from 'next/link';
import { 
  getSiteSettings, 
  getPricing, 
  getGalleryAlbums,
  getGalleryImages, 
  getTestimonials 
} from '@/lib/dataStore';
import { 
  Calendar, 
  ArrowRight, 
  Star, 
  Clock, 
  CheckCircle2, 
  HeartHandshake 
} from 'lucide-react';
import { formatEUR } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [settings, pricingList, albums, allImages, testimonials] = await Promise.all([
    getSiteSettings(),
    getPricing(),
    getGalleryAlbums(),
    getGalleryImages(),
    getTestimonials(true),
  ]);
  const privateAlbumIds = new Set(albums.filter(a => a.is_private).map(a => a.id));
  const featuredImages = allImages
    .filter(img => !img.album_id || !privateAlbumIds.has(img.album_id))
    .slice(0, 4);
  const visibleTestimonials = testimonials.slice(0, 3);

  return (
    <div className="space-y-24 pb-20 bg-white">
      
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[82vh] flex items-center justify-center bg-white border-b border-rose-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Column: Text & CTAs */}
            <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
              
              <p className="text-rose-600 text-xs tracking-[0.25em] uppercase font-semibold">
                Sur rendez-vous uniquement
              </p>

              <div className="space-y-3">
                <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif font-light text-zinc-900 tracking-tight leading-[1.1]">
                  Bonjour, je suis{' '}
                  <span className="italic font-medium text-rose-600">
                    {settings.pseudo}
                  </span>
                </h1>
                <p className="text-xl sm:text-2xl text-zinc-600 font-light font-serif italic">
                  « {settings.tagline} »
                </p>
              </div>

              <p className="text-zinc-600 text-base sm:text-lg max-w-2xl font-light leading-relaxed mx-auto lg:mx-0">
                {settings.short_bio}
              </p>

              {/* European Guarantee */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs text-zinc-600 pt-2">
                <span className="flex items-center space-x-1.5 text-zinc-700">
                  <CheckCircle2 className="w-4 h-4 text-rose-500" />
                  <span>Discrétion garantie</span>
                </span>
                <span className="flex items-center space-x-1.5 text-zinc-700">
                  <CheckCircle2 className="w-4 h-4 text-rose-500" />
                  <span>Clientèle européenne</span>
                </span>
                <span className="flex items-center space-x-1.5 text-zinc-700">
                  <CheckCircle2 className="w-4 h-4 text-rose-500" />
                  <span>Validation manuelle</span>
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
                <Link
                  href="/reserver"
                  className="w-full sm:w-auto inline-flex items-center justify-center space-x-3 px-8 py-4 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-semibold text-base transition-colors shadow-sm"
                >
                  <Calendar className="w-5 h-5" />
                  <span>Réserver un rendez-vous</span>
                </Link>

                <Link
                  href="/a-propos"
                  className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-8 py-4 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 font-medium text-base transition-colors"
                >
                  <span>Découvrir mon profil</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Right Column: Hero Image */}
            <div className="lg:col-span-5 flex justify-center relative">
              <div className="relative w-full max-w-md aspect-[4/5] overflow-hidden shadow-[0_20px_50px_rgba(244,63,94,0.12)] border border-rose-200 rounded-2xl group bg-rose-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={settings.hero_image_url}
                  alt={settings.pseudo}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                
                {/* Caption */}
                <div className="absolute bottom-5 left-5 right-5 p-4 rounded-xl bg-white/90 backdrop-blur-md border border-rose-200">
                  <h3 className="font-serif text-lg text-zinc-900 font-medium">{settings.pseudo}</h3>
                  <p className="text-xs text-rose-600 font-medium">Sur rendez-vous uniquement</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. SECTION TARIFS & DURÉES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4 max-w-3xl mx-auto mb-16">
          <span className="text-rose-600 text-xs tracking-[0.25em] uppercase font-semibold">
            Tarifs Transparents &amp; Fixes
          </span>
          <h2 className="text-3xl sm:text-5xl font-serif font-light text-zinc-900">
            Formules de Rencontre
          </h2>
          <p className="text-zinc-600 font-light text-sm sm:text-base">
            Le tarif dépend uniquement de la durée choisie. Montants transparents et tout compris en Euros.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {pricingList.map((item) => (
            <div
              key={item.id}
              className={`relative rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 ${
                item.is_popular
                  ? 'bg-rose-50/70 border-2 border-rose-400 shadow-[0_12px_35px_rgba(244,63,94,0.12)]'
                  : 'bg-white border border-rose-100 hover:border-rose-300 shadow-sm'
              }`}
            >
              {item.is_popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-rose-600 text-white text-xs font-bold tracking-wide uppercase shadow-sm">
                  Populaire
                </div>
              )}

              <div className="space-y-4">
                <div className="flex items-center space-x-2 text-zinc-500 text-sm">
                  <Clock className="w-4 h-4 text-rose-500" />
                  <span>Durée : {item.duration_label}</span>
                </div>

                <div className="space-y-1">
                  <div className="text-3xl sm:text-4xl font-serif text-zinc-900 font-medium">
                    {formatEUR(item.price_eur)}
                  </div>
                </div>

                <p className="text-zinc-600 text-xs font-light leading-relaxed pt-2">
                  {item.description || 'Prestation sur mesure dans un cadre d’exception et d’intimité totale.'}
                </p>
              </div>

              <div className="pt-8">
                <Link
                  href={`/reserver?duration=${item.duration_minutes}`}
                  className={`w-full py-3 px-4 rounded-xl flex items-center justify-center space-x-2 text-sm font-medium transition-colors ${
                    item.is_popular
                      ? 'bg-rose-600 hover:bg-rose-500 text-white font-semibold'
                      : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
                  }`}
                >
                  <span>Choisir cette formule</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. SECTION APERÇU GALERIE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-end justify-between mb-12 gap-4">
          <div className="space-y-2">
            <span className="text-rose-600 text-xs tracking-[0.25em] uppercase font-semibold">
              Galerie Photos
            </span>
            <h2 className="text-3xl sm:text-5xl font-serif font-light text-zinc-900">
              Aperçu des Albums
            </h2>
            <p className="text-zinc-600 font-light text-sm max-w-xl">
              Chaque cliché reflète l’authenticité, l’élégance et la spontanéité des moments que nous pourrions partager.
            </p>
          </div>

          <Link
            href="/galerie"
            className="inline-flex items-center space-x-2 text-sm text-rose-600 hover:text-rose-500 font-medium group"
          >
            <span>Voir toute la galerie et albums privés</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {featuredImages.map((img, idx) => (
            <Link
              key={img.id || idx}
              href="/galerie"
              className="relative aspect-[3/4] rounded-2xl overflow-hidden group border border-rose-100 hover:border-rose-300 transition-colors bg-rose-50"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.image_url}
                alt={img.title || 'Aperçu'}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-white/90 opacity-0 group-hover:opacity-100 transition-opacity border-t border-rose-100">
                <p className="text-xs text-zinc-900 font-medium">{img.title || 'Découvrir'}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. SECTION APERÇU TÉMOIGNAGES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-rose-50/50 rounded-3xl p-8 sm:p-12 border border-rose-100">
        <div className="text-center space-y-4 max-w-2xl mx-auto mb-12">
          <span className="text-rose-600 text-xs tracking-[0.25em] uppercase font-semibold">
            Avis Authentiques
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-light text-zinc-900">
            Témoignages &amp; Retours d’Expérience
          </h2>
          <p className="text-zinc-600 font-light text-xs sm:text-sm">
            Retours validés de personnes ayant partagé des moments précieux. Tous les avis sont soumis à modération avant publication.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {visibleTestimonials.map((t) => (
            <div
              key={t.id}
              className="p-6 rounded-2xl bg-white border border-rose-100 shadow-sm flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center space-x-1 text-rose-500">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-zinc-700 text-xs sm:text-sm font-light italic leading-relaxed">
                  « {t.comment} »
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-rose-100 pt-4 text-xs">
                <span className="text-zinc-900 font-medium">{t.client_name}</span>
                <span className="text-zinc-500 font-light">{t.country}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center pt-8">
          <Link
            href="/temoignages"
            className="inline-flex items-center space-x-2 text-xs text-rose-600 hover:underline font-medium"
          >
            <span>Lire tous les avis ou laisser un témoignage</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* 5. BANNIÈRE DISCRÉTION & CONFIANCE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl bg-rose-50/70 border border-rose-200 p-8 sm:p-16 text-center space-y-6">
          
          <div className="w-16 h-16 rounded-full bg-white border border-rose-200 text-rose-600 flex items-center justify-center mx-auto shadow-sm">
            <HeartHandshake className="w-8 h-8" />
          </div>

          <h2 className="text-2xl sm:text-4xl font-serif text-zinc-900 font-light">
            Prêt à partager un instant unique ?
          </h2>

          <p className="text-zinc-600 text-sm max-w-xl mx-auto font-light leading-relaxed">
            Choisissez votre date et votre durée en quelques clics. Vous pourrez transmettre votre justificatif en toute sécurité puis finaliser votre demande sur Zangi ou Telegram.
          </p>

          <div className="pt-4 flex items-center justify-center">
            <Link
              href="/reserver"
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm shadow-sm transition-colors"
            >
              Consulter le calendrier &amp; Réserver
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
