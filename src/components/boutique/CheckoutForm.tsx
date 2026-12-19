'use client';

import { useEffect, useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

interface CheckoutFormProps {
  productId: string;
  formattedPrice: string;
}

export function CheckoutForm({ productId, formattedPrice }: CheckoutFormProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const supabase = createSupabaseBrowserClient();

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const userEmail = data.session?.user?.email;
      if (userEmail) {
        setEmail((prev) => prev || userEmail);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim();
    const cleanName = fullName.trim();
    const cleanPhone = phone.trim();

    if (!cleanEmail) {
      setError('Veuillez saisir une adresse e-mail valide.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          email: cleanEmail,
          fullName: cleanName,
          phone: cleanPhone,
        }),
      });

      let data: { url?: string; error?: string } | null = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (!res.ok || !data?.url) {
        setError(
          data?.error ||
            'Impossible de lancer le paiement pour le moment. Réessayez dans un instant.'
        );
        setLoading(false);
        return;
      }

      window.location.href = data.url;
    } catch {
      setError('Erreur de connexion. Vérifiez votre réseau et réessayez.');
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-5"
    >
      <div>
        <h3 className="text-sm font-bold text-slate-900">Achat direct sans compte</h3>
        <p className="mt-0.5 text-xs text-slate-600">
          Entrez votre e-mail pour recevoir votre e-book après paiement sécurisé via FedaPay.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="checkout-name" className="mb-1 block text-xs font-medium text-slate-700">
            Nom complet
          </label>
          <input
            id="checkout-name"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Ex : Jean Koffi"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div>
          <label htmlFor="checkout-phone" className="mb-1 block text-xs font-medium text-slate-700">
            Téléphone / WhatsApp (optionnel)
          </label>
          <input
            id="checkout-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Ex : +228 90 00 00 00"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
      </div>

      <div>
        <label htmlFor="checkout-email" className="mb-1 block text-xs font-medium text-slate-700">
          Adresse e-mail <span className="text-red-500">*</span>
        </label>
        <input
          id="checkout-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="votre@email.com"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Redirection vers FedaPay...' : `Acheter maintenant · ${formattedPrice}`}
      </button>

      <p className="text-center text-[11px] text-slate-500">
        Paiement sécurisé par Mobile Money (Tmoney, Flooz, MTN, Orange) et carte bancaire.
      </p>
    </form>
  );
}
