import Link from 'next/link';
import { ShieldCheck, Lock, ArrowLeft, Mail, FileText } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10 bg-white">
      
      <div>
        <Link href="/" className="inline-flex items-center space-x-2 text-xs text-zinc-500 hover:text-rose-600 transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" />
          <span>Retour à l’accueil</span>
        </Link>
        
        <div className="flex items-center space-x-3 text-rose-600 mb-2">
          <ShieldCheck className="w-6 h-6" />
          <span className="text-xs font-semibold uppercase tracking-widest">Conformité RGPD (UE 2016/679)</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-serif text-zinc-900 font-light">
          Politique de Confidentialité &amp; Protection des Données
        </h1>
        <p className="text-zinc-500 text-xs mt-2">Dernière mise à jour : Décembre 2026</p>
      </div>

      <div className="p-8 rounded-3xl bg-rose-50/40 border border-rose-100 text-zinc-700 text-xs sm:text-sm font-light space-y-8 leading-relaxed">
        
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-serif text-zinc-900 font-medium flex items-center space-x-2">
            <Lock className="w-4 h-4 text-rose-500" />
            <span>1. Engagement de discrétion absolue</span>
          </h2>
          <p>
            La discrétion et le respect de votre sphère privée sont au cœur de nos échanges. Toutes les informations que vous transmettez lors d’une demande de rendez-vous sont traitées avec la plus stricte confidentialité et ne font l’objet d’aucune cession, vente ou partage avec des tiers.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-serif text-zinc-900 font-medium">
            2. Données collectées et finalités
          </h2>
          <p>
            Dans le cadre exclusif de la gestion de votre rendez-vous, nous collectons uniquement :
          </p>
          <ul className="list-disc pl-5 space-y-1 text-zinc-600">
            <li>Votre prénom ou pseudonyme.</li>
            <li>Votre pays de résidence (pour adapter les fuseaux horaires et échanges).</li>
            <li>Votre numéro de contact (indispensable pour la logistique).</li>
            <li>Votre adresse e-mail (facultative).</li>
            <li>Le justificatif d’achat fourni pour la réservation.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-serif text-zinc-900 font-medium">
            3. Sécurisation et durée de conservation des justificatifs
          </h2>
          <p>
            Les justificatifs transmis sont stockés dans un espace de stockage sécurisé avec contrôle strict des accès (Row Level Security). 
            <strong>Aucun code secret n’est demandé ni conservé.</strong> 
            Les justificatifs de transaction sont conservés pour une durée maximale de 30 jours après la réalisation ou l’annulation du rendez-vous, puis définitivement supprimés de nos serveurs.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-serif text-zinc-900 font-medium">
            4. Vos droits RGPD (Accès, Rectification, Suppression)
          </h2>
          <p>
            Conformément au Règlement Général sur la Protection des Données (RGPD), vous disposez à tout moment d’un droit d’accès, de rectification et d’effacement immédiat de l’ensemble de vos données personnelles (« Droit à l’oubli »).
          </p>
          <p>
            Vous pouvez exercer ce droit à tout instant via notre{' '}
            <Link href="/suppression-donnees" className="text-rose-600 underline hover:text-rose-500">
              formulaire dédié de suppression des données
            </Link>{' '}
            ou en nous contactant directement via Zangi ou Telegram. Vos données seront alors purgées sous 24 heures.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-serif text-zinc-900 font-medium">
            5. Cookies et traceurs
          </h2>
          <p>
            Ce site n’utilise aucun cookie publicitaire, aucun traceur de réseaux sociaux ni outil de pistage invasif. Seuls des cookies de session strictement nécessaires à la navigation et à l’espace administrateur sont utilisés.
          </p>
        </section>

      </div>

    </div>
  );
}
