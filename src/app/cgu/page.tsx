import Link from 'next/link';
import { ArrowLeft, FileText, CheckCircle2 } from 'lucide-react';

export default function CGUPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10 bg-white">
      
      <div>
        <Link href="/" className="inline-flex items-center space-x-2 text-xs text-zinc-500 hover:text-rose-600 transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" />
          <span>Retour à l’accueil</span>
        </Link>
        
        <h1 className="text-3xl sm:text-4xl font-serif text-zinc-900 font-light">
          Conditions Générales d’Utilisation (CGU)
        </h1>
        <p className="text-zinc-500 text-xs mt-2">Dernière mise à jour : Décembre 2026</p>
      </div>

      <div className="p-8 rounded-3xl bg-rose-50/40 border border-rose-100 text-zinc-700 text-xs sm:text-sm font-light space-y-8 leading-relaxed">
        
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-serif text-zinc-900 font-medium">
            1. Objet du site et public autorisé
          </h2>
          <p>
            Le présent site est un site personnel de présentation et de réservation de rendez-vous conviviaux et d’accompagnement social, culturel ou événementiel. 
            L’accès à ce site est strictement réservé aux personnes majeures selon la législation de leur pays de résidence (minimum 18 ans).
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-serif text-zinc-900 font-medium">
            2. Savoir-vivre, courtoisie et respect mutuel
          </h2>
          <p>
            Tout échange préalable, réservation ou rencontre repose sur le respect mutuel, la courtoisie et le consentement éclairé. Tout comportement discourtois, agressif ou non conforme aux principes de bienséance entraînera le refus immédiat de la demande et l’interruption définitive de tout contact.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-serif text-zinc-900 font-medium">
            3. Modalités de réservation et vérification
          </h2>
          <p>
            La réservation d’un créneau s’effectue en ligne via le formulaire interactif. L’enregistrement initial ne vaut pas confirmation définitive : toute réservation doit faire l’objet d’un échange direct (Zangi ou Telegram) et d’une validation manuelle après vérification indépendante du justificatif transmis.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-serif text-zinc-900 font-medium">
            4. Moyens de règlement et justificatifs
          </h2>
          <p>
            Les modalités de défraiement et de réservation sont indiquées sur la page dédiée. Seules les méthodes dont les conditions générales autorisent cet usage sont acceptées. 
            <strong>Il est formellement interdit de transmettre des codes confidentiels ou secrets non masqués.</strong>
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-serif text-zinc-900 font-medium">
            5. Annulation et reprogrammation
          </h2>
          <p>
            En cas d’imprévu, tout visiteur est invité à prévenir au minimum 6 heures avant l’horaire convenu via Zangi ou Telegram afin de convenir d’une reprogrammation sans frais.
          </p>
        </section>

      </div>

    </div>
  );
}
