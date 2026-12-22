import Link from 'next/link';

interface FooterProps {
  pseudo?: string;
  whatsappNumber?: string;
  contactEmail?: string;
}

export default function Footer({
  pseudo = 'Élodie',
  contactEmail = 'contact@elodie-rencontre.com'
}: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-rose-50/40 border-t border-rose-100 text-zinc-600 font-light text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Presentation */}
          <div className="space-y-3 md:col-span-1">
            <span className="font-serif text-2xl text-zinc-900 font-medium tracking-wide">
              {pseudo}
            </span>
            <p className="text-zinc-500 text-xs leading-relaxed">
              Rencontres privées sur rendez-vous en Europe. Courtoisie, élégance et discrétion mutuelle.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="space-y-3">
            <h4 className="text-zinc-900 font-semibold text-xs tracking-[0.18em] uppercase font-sans">Navigation</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/" className="hover:text-rose-600 transition-colors">Accueil</Link></li>
              <li><Link href="/a-propos" className="hover:text-rose-600 transition-colors">À Propos</Link></li>
              <li><Link href="/galerie" className="hover:text-rose-600 transition-colors">Galerie</Link></li>
              <li><Link href="/reserver" className="hover:text-rose-600 transition-colors">Réservation &amp; Tarifs</Link></li>
              <li><Link href="/temoignages" className="hover:text-rose-600 transition-colors">Témoignages</Link></li>
            </ul>
          </div>

          {/* Legal & RGPD */}
          <div className="space-y-3">
            <h4 className="text-zinc-900 font-semibold text-xs tracking-[0.18em] uppercase font-sans">Informations</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/politique-confidentialite" className="hover:text-rose-600 transition-colors">Politique de Confidentialité</Link></li>
              <li><Link href="/cgu" className="hover:text-rose-600 transition-colors">Conditions Générales</Link></li>
              <li><Link href="/suppression-donnees" className="hover:text-rose-600 transition-colors">Suppression des données</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h4 className="text-zinc-900 font-semibold text-xs tracking-[0.18em] uppercase font-sans">Contact</h4>
            <p className="text-xs text-zinc-500">
              Pour toute demande préalable :
            </p>
            <p className="text-xs text-zinc-800 font-medium">
              {contactEmail}
            </p>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-rose-100 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 space-y-4 sm:space-y-0">
          <p>© {currentYear} {pseudo}. Site réservé aux personnes majeures (+18 ans).</p>
          <div className="flex space-x-4">
            <span>EUR (€)</span>
            <span>•</span>
            <span>Europe/Paris</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
