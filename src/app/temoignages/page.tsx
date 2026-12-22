'use client';

import { useState, useEffect } from 'react';
import { Testimonial } from '@/types';
import { EUROPEAN_COUNTRIES } from '@/lib/constants';
import { Star, MessageSquare, Send, CheckCircle2, ShieldCheck } from 'lucide-react';

export default function TestimonialsPage() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [clientName, setClientName] = useState('');
  const [country, setCountry] = useState(EUROPEAN_COUNTRIES[0].name);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    async function loadTestimonials() {
      try {
        const res = await fetch('/api/testimonials');
        const data = await res.json();
        setTestimonials(data);
      } catch (err) {
        console.error('Error fetching testimonials', err);
      } finally {
        setLoading(false);
      }
    }
    loadTestimonials();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!clientName.trim() || !comment.trim()) {
      setErrorMsg('Veuillez renseigner votre prénom et votre commentaire.');
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch('/api/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_name: clientName.trim(),
          country,
          rating,
          comment: comment.trim()
        })
      });

      if (!res.ok) throw new Error('Erreur lors de la soumission.');

      setSuccessMsg(true);
      setClientName('');
      setComment('');
      setRating(5);
    } catch {
      setErrorMsg('Une erreur est survenue lors de l’envoi de votre témoignage.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16 bg-white">
      
      {/* Header */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <p className="text-rose-600 text-xs tracking-[0.25em] uppercase font-semibold">
          Avis &amp; Retours
        </p>
        <h1 className="text-4xl sm:text-5xl font-serif text-zinc-900 font-light">
          Témoignages Clients
        </h1>
        <p className="text-zinc-600 text-xs sm:text-sm font-light">
          Retrouvez les impressions partagées par les gentlemen ayant partagé des moments privilégiés.
        </p>
      </div>

      {/* Grid of verified testimonials */}
      {loading ? (
        <div className="text-center py-16 text-zinc-500 text-sm">Chargement des avis...</div>
      ) : testimonials.length === 0 ? (
        <div className="text-center py-16 text-zinc-500 text-sm">Aucun témoignage publié pour le moment.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="p-8 rounded-3xl bg-white border border-rose-100 hover:border-rose-300 shadow-sm transition-colors flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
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
                <div>
                  <p className="text-zinc-900 font-medium">{t.client_name}</p>
                  <p className="text-zinc-500 font-light">{t.country}</p>
                </div>
                <div className="flex items-center space-x-1 text-[11px] text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-full">
                  <ShieldCheck className="w-3 h-3 text-rose-500" />
                  <span>Vérifié</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUBMISSION FORM */}
      <div className="max-w-2xl mx-auto p-8 sm:p-10 rounded-3xl bg-rose-50/50 border border-rose-200 space-y-6">
        <div className="space-y-2 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start space-x-2 text-rose-600">
            <MessageSquare className="w-5 h-5" />
            <h2 className="text-xl font-serif text-zinc-900 font-medium">
              Partager votre expérience
            </h2>
          </div>
          <p className="text-xs text-zinc-600 font-light">
            Votre prénom ou pseudonyme et votre pays apparaîtront uniquement après validation manuelle par l’administrateur.
          </p>
        </div>

        {successMsg ? (
          <div className="p-6 rounded-2xl bg-white border border-rose-200 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-rose-500 mx-auto" />
            <p className="text-zinc-900 font-medium text-sm">Merci pour votre retour !</p>
            <p className="text-xs text-zinc-600">
              Votre témoignage a bien été transmis. Il sera publié après relecture dans l’espace administrateur.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs text-zinc-700 font-medium">Prénom ou Pseudonyme</label>
                <input
                  type="text"
                  placeholder="Ex : Marc D."
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm focus:outline-none focus:border-rose-500 placeholder:text-zinc-400"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-zinc-700 font-medium">Pays</label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm focus:outline-none focus:border-rose-500"
                >
                  {EUROPEAN_COUNTRIES.map((c) => (
                    <option key={c.code} value={c.name}>
                      {c.flag} {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Star rating selector */}
            <div className="space-y-1.5">
              <label className="text-xs text-zinc-700 font-medium">Votre note sur 5 étoiles</label>
              <div className="flex items-center space-x-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setRating(star)}
                    className="p-1 hover:scale-110 transition-transform"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= rating
                          ? 'text-rose-500 fill-current'
                          : 'text-zinc-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Comment */}
            <div className="space-y-1.5">
              <label className="text-xs text-zinc-700 font-medium">Votre témoignage</label>
              <textarea
                rows={4}
                placeholder="Décrivez en quelques mots l'échange, l'ambiance, la ponctualité ou votre ressenti..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm focus:outline-none focus:border-rose-500 resize-none placeholder:text-zinc-400"
                required
              />
            </div>

            {errorMsg && (
              <p className="text-xs text-red-600">{errorMsg}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs uppercase tracking-wider transition-colors shadow-sm flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Envoi...' : 'Soumettre mon avis'}</span>
            </button>

          </form>
        )}
      </div>

    </div>
  );
}
