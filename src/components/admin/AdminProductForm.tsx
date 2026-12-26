'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

interface UploadedFileMeta {
  bucket: string;
  path: string;
  publicUrl: string | null;
  fileName: string;
  fileSize: number;
  fileFormat: string;
}

export function AdminProductForm() {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [isPublished, setIsPublished] = useState(true);

  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [ebookFile, setEbookFile] = useState<File | null>(null);

  const [statusLabel, setStatusLabel] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  async function uploadAsset(file: File, type: 'cover' | 'ebook'): Promise<UploadedFileMeta> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);

    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      body: formData,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(
        data?.error ||
          (type === 'cover'
            ? "Échec de l'envoi de la couverture."
            : "Échec de l'envoi du fichier e-book.")
      );
    }

    return data as UploadedFileMeta;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    setSaving(true);

    try {
      let coverUrl: string | null = null;
      let ebookMeta: UploadedFileMeta | null = null;

      if (coverFile) {
        setStatusLabel('Envoi de la couverture...');
        const uploadedCover = await uploadAsset(coverFile, 'cover');
        coverUrl = uploadedCover.publicUrl;
      }

      if (ebookFile) {
        setStatusLabel('Envoi du fichier e-book (PDF/EPUB)...');
        ebookMeta = await uploadAsset(ebookFile, 'ebook');
      }

      const cleanShort = shortDescription.trim();
      const cleanDesc = description.trim() || cleanShort || title.trim();

      setStatusLabel("Enregistrement de l'e-book...");
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          price: Number(price),
          compare_at_price: compareAtPrice.trim() ? Number(compareAtPrice) : null,
          currency: 'XOF',
          short_description: cleanShort || undefined,
          description: cleanDesc,
          cover_url: coverUrl,
          is_published: isPublished,
          file_bucket: ebookMeta?.bucket || null,
          file_path: ebookMeta?.path || null,
          file_name: ebookMeta?.fileName || null,
          file_size: ebookMeta?.fileSize ?? null,
          file_format: ebookMeta?.fileFormat || null,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || "Erreur lors de l'enregistrement.");
      }

      setMessage({
        type: 'success',
        text: `E-book « ${data?.product?.title || title} » publié avec ses fichiers.`,
      });

      setTitle('');
      setPrice('');
      setCompareAtPrice('');
      setShortDescription('');
      setDescription('');
      setCoverFile(null);
      setEbookFile(null);
      setIsPublished(true);

      router.refresh();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erreur inattendue.',
      });
    } finally {
      setStatusLabel(null);
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div>
        <h2 className="text-lg font-bold text-slate-900">
          Ajouter un e-book / lancer une promo
        </h2>
        <p className="text-xs text-slate-500">
          Choisis l&apos;image de couverture et le fichier PDF/EPUB directement depuis ton ordinateur.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Titre de l&apos;e-book *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex. Guide pratique RH"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Prix de vente (XOF) *
          </label>
          <input
            type="number"
            min="0"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="2000"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Prix barré promo (optionnel)
          </label>
          <input
            type="number"
            min="0"
            value={compareAtPrice}
            onChange={(e) => setCompareAtPrice(e.target.value)}
            placeholder="3500"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <label className="block text-xs font-semibold text-slate-800">
            Image de couverture (JPG, PNG, WEBP)
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
            className="mt-2 block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
          />
          {coverFile && (
            <p className="mt-1.5 truncate text-[11px] text-slate-500">
              Sélectionné : {coverFile.name}
            </p>
          )}
        </div>

        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <label className="block text-xs font-semibold text-slate-800">
            Fichier de l&apos;e-book (PDF / EPUB)
          </label>
          <input
            type="file"
            accept=".pdf,.epub,application/pdf,application/epub+zip"
            onChange={(e) => setEbookFile(e.target.files?.[0] || null)}
            className="mt-2 block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
          />
          {ebookFile && (
            <p className="mt-1.5 truncate text-[11px] text-slate-500">
              Sélectionné : {ebookFile.name}
            </p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700">
          Résumé court (optionnel)
        </label>
        <input
          type="text"
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          placeholder="Résumé affiché sur la carte boutique"
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700">
          Description complète (affichée sur la fiche de l&apos;e-book)
        </label>
        <textarea
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Détails des chapitres, bénéfices, ce que le lecteur va obtenir..."
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
        />
      </div>

      <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
        <input
          type="checkbox"
          checked={isPublished}
          onChange={(e) => setIsPublished(e.target.checked)}
        />
        Publier immédiatement dans la boutique
      </label>

      {statusLabel && (
        <p className="text-xs font-medium text-indigo-600">{statusLabel}</p>
      )}

      {message && (
        <div
          className={`rounded-lg px-4 py-3 text-xs font-semibold ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
              : 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20'
          }`}
        >
          {message.text}
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
      >
        {saving ? 'Publication en cours...' : "Publier l'e-book"}
      </button>
    </form>
  );
}
