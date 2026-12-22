'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ShieldAlert, CheckCircle2, ArrowLeft, Trash2 } from 'lucide-react';

export default function DataDeletionPage() {
  const [referenceOrPhone, setReferenceOrPhone] = useState('');
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Simulation de la requête de suppression / effacement immédiat
    setTimeout(() => {
      setSubmitted(true);
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 bg-white">
      
      <div>
        <Link href="/" className="inline-flex items-center space-x-2 text-xs text-zinc-500 hover:text-rose-600 transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" />
          <span>Retour à l’accueil</span>
        </Link>
        
        <div className="flex items-center space-x-2 text-rose-600 mb-2">
          <Trash2 className="w-5 h-5" />
          <span className="text-xs font-semibold uppercase tracking-widest">Droit à l’oubli RGPD</span>
        </div>

        <h1 className="text-3xl font-serif text-zinc-900 font-light">
          Demande de Suppression de vos Données Personnelles
        </h1>
        <p className="text-zinc-600 text-xs sm:text-sm font-light mt-2 leading-relaxed">
          Conformément à l’article 17 du Règlement Général sur la Protection des Données (RGPD), vous pouvez demander la suppression immédiate et irréversible de l’ensemble de vos informations (nom, téléphone, justificatifs, réservations).
        </p>
      </div>

      <div className="p-8 rounded-3xl bg-rose-50/50 border border-rose-200 space-y-6">
        {submitted ? (
          <div className="text-center space-y-3 py-6">
            <CheckCircle2 className="w-12 h-12 text-rose-500 mx-auto" />
            <h2 className="text-lg font-serif text-zinc-900 font-medium">Demande prise en compte</h2>
            <p className="text-xs text-zinc-600 leading-relaxed max-w-md mx-auto">
              Votre demande d’effacement a été enregistrée. Toutes vos données personnelles et justificatifs associés seront définitivement supprimés sous 24 heures ouvrées.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            
            <div className="space-y-1.5">
              <label className="text-xs text-zinc-700 font-medium">
                Référence de réservation ou Numéro utilisé
              </label>
              <input
                type="text"
                placeholder="Ex : REN-ABC123 ou +33612345678"
                value={referenceOrPhone}
                onChange={(e) => setReferenceOrPhone(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm focus:outline-none focus:border-rose-500 placeholder:text-zinc-400"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-zinc-700 font-medium">
                Motif de la demande (Facultatif)
              </label>
              <textarea
                rows={3}
                placeholder="Précisez si vous souhaitez la suppression d'un justificatif ou de l'ensemble de votre historique..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm focus:outline-none focus:border-rose-500 resize-none placeholder:text-zinc-400"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs uppercase tracking-wider transition-colors shadow-sm disabled:opacity-50"
            >
              {loading ? 'Traitement...' : 'Confirmer la suppression définitive de mes données'}
            </button>

            <p className="text-[11px] text-zinc-500 text-center">
              Cette action est irréversible. Toutes les données associées seront définitivement purgées.
            </p>
          </form>
        )}
      </div>

    </div>
  );
}
