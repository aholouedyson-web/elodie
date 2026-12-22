'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, ShieldCheck, ArrowRight, AlertCircle } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Identifiants incorrects.');
      }

      router.push('/admin');
      router.refresh();
    } catch (err: unknown) {
      const e = err as Error;
      setErrorMsg(e.message || 'Erreur d’authentification');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-white">
      <div className="w-full max-w-md p-8 sm:p-10 rounded-3xl bg-rose-50/50 border border-rose-200 shadow-sm space-y-8">
        
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-white border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-serif text-zinc-900 font-medium">
            Administration Privée
          </h1>
          <p className="text-xs text-zinc-600 font-light">
            Espace d’administration réservé. Veuillez vous identifier pour gérer le site, les réservations et les tarifs.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-center space-x-2 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs text-zinc-700 font-medium">Identifiant ou Email</label>
            <input
              type="text"
              placeholder="Identifiant"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm focus:outline-none focus:border-rose-500 placeholder:text-zinc-400"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-zinc-700 font-medium">Mot de passe</label>
            <input
              type="password"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm focus:outline-none focus:border-rose-500 placeholder:text-zinc-400"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs uppercase tracking-wider transition-colors flex items-center justify-center space-x-2 shadow-sm disabled:opacity-50"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{loading ? 'Connexion en cours...' : 'Se connecter'}</span>
          </button>
        </form>

      </div>
    </div>
  );
}
