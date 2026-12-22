import Link from 'next/link';
import { getSiteSettings } from '@/lib/dataStore';
import { 
  Heart, 
  Compass, 
  CheckCircle, 
  Calendar, 
  ShieldCheck,
  Award
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AboutPage() {
  const settings = await getSiteSettings();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-20 bg-white">
      
      {/* 1. Header Profile Presentation */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        {/* Portrait image */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="relative w-full max-w-md aspect-[3/4] rounded-3xl overflow-hidden border border-rose-200 shadow-[0_20px_50px_rgba(244,63,94,0.12)] bg-rose-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={settings.portrait_image_url || settings.hero_image_url}
              alt={settings.pseudo}
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-6 left-6 right-6 p-4 rounded-xl bg-white/90 backdrop-blur-md border border-rose-200 text-center">
              <p className="font-serif text-xl text-zinc-900 font-medium">{settings.pseudo}</p>
              <p className="text-xs text-rose-600 font-medium mt-1">Élégance • Discrétion • Esprit libre</p>
            </div>
          </div>
        </div>

        {/* Biography & Presentation */}
        <div className="lg:col-span-7 space-y-6">
          <p className="text-rose-600 text-xs tracking-[0.25em] uppercase font-semibold">
            À Propos
          </p>

          <h1 className="text-4xl sm:text-5xl font-serif text-zinc-900 font-light">
            Une rencontre guidée par le raffinement et l’authenticité
          </h1>

          <p className="text-zinc-700 text-base sm:text-lg font-light leading-relaxed">
            {settings.full_bio}
          </p>

          <div className="p-6 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-3">
            <div className="flex items-center space-x-2 text-rose-600 font-medium text-sm">
              <Award className="w-4 h-4" />
              <span>Ma Philosophie de Rencontre</span>
            </div>
            <p className="text-zinc-600 text-xs sm:text-sm font-light leading-relaxed">
              J’accorde une importance capitale à la complicité intellectuelle, au respect mutuel et à la prévenance. Chaque instant partagé est pensé pour vous offrir une parenthèse reposante, bienveillante et mémorable.
            </p>
          </div>

          <div className="flex flex-wrap gap-4 pt-2">
            <Link
              href="/reserver"
              className="px-8 py-3.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm shadow-sm inline-flex items-center space-x-2 transition-colors"
            >
              <Calendar className="w-4 h-4" />
              <span>Réserver une rencontre</span>
            </Link>
          </div>
        </div>

      </section>

      {/* 2. Structured Cards: Interests, Activities, Preferences */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Centres d'intérêt */}
        <div className="p-8 rounded-3xl bg-white border border-rose-100 hover:border-rose-300 shadow-sm transition-colors space-y-6">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-serif text-zinc-900 font-medium">Centres d’Intérêt</h3>
            <p className="text-xs text-zinc-500 mt-1">Ce qui me passionne et m’inspire au quotidien</p>
          </div>
          <ul className="space-y-3">
            {settings.interests.map((item, idx) => (
              <li key={idx} className="flex items-start space-x-3 text-xs sm:text-sm text-zinc-700 font-light">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0 mt-2" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Activités */}
        <div className="p-8 rounded-3xl bg-white border border-rose-100 hover:border-rose-300 shadow-sm transition-colors space-y-6">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center">
            <Heart className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-serif text-zinc-900 font-medium">Activités Privilégiées</h3>
            <p className="text-xs text-zinc-500 mt-1">Les moments que nous pouvons partager</p>
          </div>
          <ul className="space-y-3">
            {settings.activities.map((item, idx) => (
              <li key={idx} className="flex items-start space-x-3 text-xs sm:text-sm text-zinc-700 font-light">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0 mt-2" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Préférences & Savoir-être */}
        <div className="p-8 rounded-3xl bg-white border border-rose-100 hover:border-rose-300 shadow-sm transition-colors space-y-6">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-serif text-zinc-900 font-medium">Savoir-Être &amp; Préférences</h3>
            <p className="text-xs text-zinc-500 mt-1">Le cadre idéal pour notre confort mutuel</p>
          </div>
          <ul className="space-y-3">
            {settings.preferences.map((item, idx) => (
              <li key={idx} className="flex items-start space-x-3 text-xs sm:text-sm text-zinc-700 font-light">
                <CheckCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

      </section>

      {/* 3. Bottom CTA */}
      <section className="text-center p-12 rounded-3xl bg-rose-50/70 border border-rose-200 space-y-4">
        <h2 className="text-2xl sm:text-3xl font-serif text-zinc-900 font-light">
          Envie d’en savoir plus ou de planifier un moment ?
        </h2>
        <p className="text-zinc-600 text-sm max-w-xl mx-auto font-light">
          Mes disponibilités sont mises à jour chaque semaine. N’hésitez pas à sélectionner la formule qui vous correspond le mieux.
        </p>
        <div className="pt-2">
          <Link
            href="/reserver"
            className="px-8 py-3.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm shadow-sm inline-block transition-colors"
          >
            Accéder à la réservation
          </Link>
        </div>
      </section>

    </div>
  );
}
