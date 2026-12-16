'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Loader2, PlusCircle } from 'lucide-react';

export function NewProductForm() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [productType, setProductType] = useState('ebook');
  const [price, setPrice] = useState('5000');
  const [currency, setCurrency] = useState('XOF');
  const [authorName, setAuthorName] = useState('DOMARKET EBOOKS');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [storagePath, setStoragePath] = useState('');
  const [externalAccessUrl, setExternalAccessUrl] = useState('');
  const [isPopular, setIsPopular] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          product_type: productType,
          price: Number(price),
          currency: currency.trim() || 'XOF',
          author_name: authorName.trim() || 'DOMARKET EBOOKS',
          short_description: shortDescription.trim(),
          description: description.trim() || shortDescription.trim(),
          cover_image_url: coverImageUrl.trim(),
          storage_path: storagePath.trim(),
          external_access_url: externalAccessUrl.trim(),
          is_popular: isPopular,
          is_new: isNew,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data?.error || 'Impossible de publier ce produit.');
        setLoading(false);
        return;
      }

      setSuccessMsg(`Produit « ${data.product.title} » publié dans la boutique.`);
      setTitle('');
      setShortDescription('');
      setDescription('');
      setStoragePath('');
      setExternalAccessUrl('');
      setLoading(false);
      router.refresh();
    } catch {
      setErrorMsg('Erreur réseau lors de la création du produit.');
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
    >
      <h2 className="text-lg font-extrabold text-[#0F2537]">
        Ajouter un nouveau produit numérique
      </h2>

      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-bold text-[#0F2537] mb-1">
            Titre du produit *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex. : Guide pratique de vente en ligne"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F2537] focus:border-[#EA580C] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#0F2537] mb-1">
            Type de produit *
          </label>
          <select
            value={productType}
            onChange={(e) => setProductType(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0F2537] focus:border-[#EA580C] focus:outline-none"
          >
            <option value="ebook">E-book</option>
            <option value="video_course">Formation vidéo</option>
            <option value="audio_course">Formation audio</option>
            <option value="audiobook">Livre audio</option>
            <option value="guide_doc">Guide &amp; document</option>
            <option value="bundle">Pack numérique</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-bold text-[#0F2537] mb-1">
            Prix *
          </label>
          <input
            type="number"
            min="0"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F2537] focus:border-[#EA580C] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#0F2537] mb-1">
            Devise
          </label>
          <input
            type="text"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            placeholder="XOF"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F2537] focus:border-[#EA580C] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#0F2537] mb-1">
            Auteur / Formateur
          </label>
          <input
            type="text"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F2537] focus:border-[#EA580C] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-[#0F2537] mb-1">
          Résumé court
        </label>
        <input
          type="text"
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          placeholder="Une phrase claire résumant la valeur de la ressource"
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F2537] focus:border-[#EA580C] focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-[#0F2537] mb-1">
          Description complète
        </label>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Détaillez le contenu, les chapitres ou les modules..."
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F2537] focus:border-[#EA580C] focus:outline-none"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-bold text-[#0F2537] mb-1">
            URL image de couverture
          </label>
          <input
            type="url"
            value={coverImageUrl}
            onChange={(e) => setCoverImageUrl(e.target.value)}
            placeholder="https://..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F2537] focus:border-[#EA580C] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#0F2537] mb-1">
            Chemin fichier (bucket digital-files)
          </label>
          <input
            type="text"
            value={storagePath}
            onChange={(e) => setStoragePath(e.target.value)}
            placeholder="Ex. : ebooks/guide-vente.pdf"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F2537] focus:border-[#EA580C] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#0F2537] mb-1">
            Lien d’accès externe (optionnel)
          </label>
          <input
            type="url"
            value={externalAccessUrl}
            onChange={(e) => setExternalAccessUrl(e.target.value)}
            placeholder="https://..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F2537] focus:border-[#EA580C] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-5 pt-1">
        <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0F2537] cursor-pointer">
          <input
            type="checkbox"
            checked={isPopular}
            onChange={(e) => setIsPopular(e.target.checked)}
            className="rounded border-slate-300 text-[#EA580C]"
          />
          Afficher dans Produits populaires
        </label>

        <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0F2537] cursor-pointer">
          <input
            type="checkbox"
            checked={isNew}
            onChange={(e) => setIsNew(e.target.checked)}
            className="rounded border-slate-300 text-[#EA580C]"
          />
          Marquer comme Nouveauté
        </label>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-xl bg-[#EA580C] px-5 py-3 text-sm font-bold text-white hover:bg-[#C2410C] disabled:opacity-60 transition-colors"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Publication...
          </>
        ) : (
          <>
            <PlusCircle className="h-4 w-4" />
            Publier le produit
          </>
        )}
      </button>
    </form>
  );
}
