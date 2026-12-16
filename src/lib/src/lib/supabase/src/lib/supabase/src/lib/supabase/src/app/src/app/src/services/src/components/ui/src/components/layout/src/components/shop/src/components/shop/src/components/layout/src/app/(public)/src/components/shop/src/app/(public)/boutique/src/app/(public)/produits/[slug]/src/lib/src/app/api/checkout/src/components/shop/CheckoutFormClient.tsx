'use client';

import { useState, type FormEvent } from 'react';
import { Lock, Loader2, ShieldCheck } from 'lucide-react';
const formatPrice = (price?: number, currency?: string) => `${price ?? 0} ${currency || 'FCFA'}`;
const getProductTypeLabel = (type?: string) => type || 'E-book';
import type { Product } from '@/types/database';

interface CheckoutFormClientProps {
  product: Product;
  defaultEmail?: string;
  defaultName?: string;
}

export function CheckoutFormClient({
  product,
  defaultEmail = '',
  defaultName = '',
}: CheckoutFormClientProps) {
  const [customerName, setCustomerName] = useState(defaultName);
  const [customerEmail, setCustomerEmail] = useState(defaultEmail);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productSlug: product.slug,
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok || !data?.paymentUrl) {
        setErrorMsg(data?.error || 'Impossible de démarrer le paiement.');
        setLoading(false);
        return;
      }

      window.location.href = data.paymentUrl;
    } catch {
      setErrorMsg('Erreur réseau. Veuillez réessayer.');
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12 items-start">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5"
      >
        <div>
          <h2 className="text-xl font-extrabold text-[#0F2537]">
            Vos coordonnées de livraison
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Votre produit numérique et votre reçu seront envoyés à cette adresse e-mail.
          </p>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {errorMsg}
          </div>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="customerName"
            className="block text-sm font-bold text-[#0F2537]"
          >
            Nom complet *
          </label>
          <input
            id="customerName"
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Ex. : Koffi Mensah"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2537] focus:border-[#EA580C] focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="customerEmail"
            className="block text-sm font-bold text-[#0F2537]"
          >
            Adresse e-mail *
          </label>
          <input
            id="customerEmail"
            type="email"
            required
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            placeholder="vous@exemple.com"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2537] focus:border-[#EA580C] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#C2410C] disabled:opacity-60 transition-colors"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Redirection vers FedaPay...
            </>
          ) : (
            <>
              <Lock className="h-4 w-4" />
              Payer {formatPrice(product.price, product.currency)} avec FedaPay
            </>
          )}
        </button>

        <p className="inline-flex items-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="h-4 w-4 text-[#EA580C] shrink-0" />
          Paiement sécurisé opéré par FedaPay. Aucun mot de passe requis pour commander.
        </p>
      </form>

      <aside className="lg:col-span-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 space-y-4">
        <h3 className="text-base font-extrabold text-[#0F2537]">
          Récapitulatif de commande
        </h3>

        <div className="flex gap-3.5 items-center">
          {product.cover_image_url ? (
            <img
              src={product.cover_image_url}
              alt={product.title}
              className="h-16 w-20 rounded-xl object-cover border border-slate-200 shrink-0"
            />
          ) : null}
          <div>
            <span className="inline-block rounded bg-orange-100 px-2 py-0.5 text-[11px] font-bold text-[#EA580C]">
              {getProductTypeLabel(product.product_type)}
            </span>
            <p className="mt-1 text-sm font-bold text-[#0F2537]">{product.title}</p>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-4 flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-600">Total à payer</span>
          <span className="text-xl font-extrabold text-[#0F2537]">
            {formatPrice(product.price, product.currency)}
          </span>
        </div>
      </aside>
    </div>
  );
}
