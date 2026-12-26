'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export interface AdminCatalogProduct {
  id: string;
  title: string;
  price: number;
  compare_at_price?: number | null;
  currency?: string | null;
  is_published?: boolean | null;
}

interface RowDraft {
  price: string;
  compareAtPrice: string;
  discountPercent: string;
  isPublished: boolean;
}

function buildInitialDrafts(products: AdminCatalogProduct[]): Record<string, RowDraft> {
  const map: Record<string, RowDraft> = {};
  for (const p of products) {
    const price = Number(p.price || 0);
    const compare = p.compare_at_price != null ? Number(p.compare_at_price) : null;
    let discountPercent = '';
    if (compare && compare > price && price > 0) {
      discountPercent = String(Math.round(((compare - price) / compare) * 100));
    }
    map[p.id] = {
      price: String(price),
      compareAtPrice: compare ? String(compare) : '',
      discountPercent,
      isPublished: p.is_published !== false,
    };
  }
  return map;
}

export function AdminCatalogManager({ products }: { products: AdminCatalogProduct[] }) {
  const router = useRouter();
  const [drafts, setDrafts] = useState<Record<string, RowDraft>>(() =>
    buildInitialDrafts(products)
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  function updateRow(id: string, patch: Partial<RowDraft>) {
    setDrafts((prev) => {
      const current = prev[id] || {
        price: '0',
        compareAtPrice: '',
        discountPercent: '',
        isPublished: true,
      };
      return { ...prev, [id]: { ...current, ...patch } };
    });
  }

  function applyDiscountPercent(id: string) {
    const row = drafts[id];
    if (!row) return;

    const pct = Number(row.discountPercent);
    const basePrice = Number(row.compareAtPrice || row.price);

    if (Number.isNaN(pct) || pct <= 0 || pct >= 100 || Number.isNaN(basePrice) || basePrice <= 0) {
      setFeedback({
        type: 'error',
        text: 'Entre un % de réduction entre 1 et 99 ainsi qu’un prix de base valide.',
      });
      return;
    }

    const discountedPrice = Math.max(0, Math.round(basePrice * (1 - pct / 100)));
    updateRow(id, {
      compareAtPrice: String(basePrice),
      price: String(discountedPrice),
    });
    setFeedback({
      type: 'success',
      text: `Réduction de ${pct}% calculée : ${discountedPrice} XOF (au lieu de ${basePrice} XOF). Clique sur Enregistrer.`,
    });
  }

  async function saveRow(product: AdminCatalogProduct) {
    const row = drafts[product.id];
    if (!row) return;

    setBusyId(product.id);
    setFeedback(null);

    try {
      const compareTrimmed = row.compareAtPrice.trim();
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          price: Number(row.price),
          compare_at_price: compareTrimmed ? Number(compareTrimmed) : null,
          is_published: row.isPublished,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || 'Échec de la mise à jour.');
      }

      setFeedback({
        type: 'success',
        text: `« ${product.title} » mis à jour.`,
      });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.',
      });
    } finally {
      setBusyId(null);
    }
  }

  async function deleteRow(product: AdminCatalogProduct) {
    const confirmed = window.confirm(
      `Supprimer définitivement « ${product.title} » et ses fichiers liés ?`
    );
    if (!confirmed) return;

    setBusyId(product.id);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: 'DELETE',
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || 'Échec de la suppression.');
      }

      setFeedback({
        type: 'success',
        text: `« ${product.title} » supprimé.`,
      });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erreur lors de la suppression.',
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Catalogue des e-books — Prix, promotions &amp; réductions
          </h2>
          <p className="text-xs text-slate-500">
            Renseigne le prix barré (promo) ou applique un % de réduction, puis clique sur Enregistrer.
          </p>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-lg px-4 py-3 text-xs font-semibold ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
              : 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {products.length === 0 ? (
        <p className="text-sm text-slate-500">Aucun e-book dans le catalogue pour le moment.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead>
              <tr className="text-slate-500">
                <th className="py-2.5 pr-4 font-semibold">Titre</th>
                <th className="px-2 py-2.5 font-semibold">Prix barré (XOF)</th>
                <th className="px-2 py-2.5 font-semibold">Réduction %</th>
                <th className="px-2 py-2.5 font-semibold">Prix final (XOF)</th>
                <th className="px-2 py-2.5 font-semibold">État</th>
                <th className="py-2.5 pl-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((product) => {
                const row = drafts[product.id] || {
                  price: String(product.price ?? 0),
                  compareAtPrice: product.compare_at_price ? String(product.compare_at_price) : '',
                  discountPercent: '',
                  isPublished: product.is_published !== false,
                };
                const isBusy = busyId === product.id;

                return (
                  <tr key={product.id} className="align-middle">
                    <td className="py-3 pr-4 font-semibold text-slate-900">
                      {product.title}
                    </td>

                    <td className="px-2 py-3">
                      <input
                        type="number"
                        min="0"
                        value={row.compareAtPrice}
                        onChange={(e) =>
                          updateRow(product.id, { compareAtPrice: e.target.value })
                        }
                        placeholder="Ex. 10000"
                        className="w-28 rounded-lg border border-slate-300 px-2.5 py-1.5 text-slate-900"
                      />
                    </td>

                    <td className="px-2 py-3">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min="1"
                          max="99"
                          value={row.discountPercent}
                          onChange={(e) =>
                            updateRow(product.id, { discountPercent: e.target.value })
                          }
                          placeholder="20"
                          className="w-16 rounded-lg border border-slate-300 px-2 py-1.5 text-slate-900"
                        />
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => applyDiscountPercent(product.id)}
                          className="rounded-lg bg-amber-50 px-2.5 py-1.5 font-semibold text-amber-800 ring-1 ring-inset ring-amber-600/20 hover:bg-amber-100 disabled:opacity-50"
                        >
                          Appliquer
                        </button>
                      </div>
                    </td>

                    <td className="px-2 py-3">
                      <input
                        type="number"
                        min="0"
                        value={row.price}
                        onChange={(e) => updateRow(product.id, { price: e.target.value })}
                        className="w-28 rounded-lg border border-slate-300 px-2.5 py-1.5 font-semibold text-slate-900"
                      />
                    </td>

                    <td className="px-2 py-3">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          updateRow(product.id, { isPublished: !row.isPublished })
                        }
                        className={`rounded-full px-3 py-1 font-semibold ${
                          row.isPublished
                            ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
                            : 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-300'
                        }`}
                      >
                        {row.isPublished ? 'Publié' : 'Brouillon'}
                      </button>
                    </td>

                    <td className="py-3 pl-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => saveRow(product)}
                          className="rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                        >
                          {isBusy ? '...' : 'Enregistrer'}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => deleteRow(product)}
                          className="rounded-lg bg-rose-50 px-3 py-1.5 font-semibold text-rose-700 ring-1 ring-inset ring-rose-600/20 hover:bg-rose-100 disabled:opacity-50"
                        >
                          Supprimer
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
