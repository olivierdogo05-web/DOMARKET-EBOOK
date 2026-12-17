import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  formatPrice,
  getProductTypeLabel,
  getSiteSettings,
} from '@/services/storefront.service';

export const dynamic = 'force-dynamic';

interface BoutiqueProduct {
  id: string;
  title?: string | null;
  slug?: string | null;
  description?: string | null;
  price?: number | null;
  currency?: string | null;
  product_type?: string | null;
  cover_url?: string | null;
  is_published?: boolean | null;
  created_at?: string | null;
}

export default async function BoutiquePage() {
  const settings = await getSiteSettings();
  const siteName = settings.site_name || 'DOMARKET EBOOKS';

  let products: BoutiqueProduct[] = [];

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(data)) {
      products = data.filter((item) => item.is_published !== false);
    }
  } catch {
    products = [];
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar siteName={siteName} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {/* En-tête de la boutique */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
              Catalogue officiel
            </span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Boutique {siteName}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
              Ressources numériques, e-books et formations pratiques disponibles
              sur {siteName}.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 shadow-sm">
              {products.length}{' '}
              {products.length > 1 ? 'ressources' : 'ressource'}
            </span>
            <Link
              href="/mes-achats"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              Mes achats
            </Link>
          </div>
        </div>

        {/* Liste des produits ou état vide */}
        {products.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">
              Aucun produit publié pour le moment
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
              Les e-books et formations ajoutés dans votre base Supabase
              apparaîtront ici dès leur publication.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Retour à l&apos;accueil
              </Link>
              <Link
                href="/assistance"
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Assistance
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => {
              const hrefSlug = product.slug || product.id;
              const typeLabel = getProductTypeLabel(
                product.product_type ?? undefined
              );
              const priceText = formatPrice(
                product.price ?? 0,
                product.currency ?? undefined
              );

              return (
                <article
                  key={product.id}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div>
                    <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                      {product.cover_url ? (
                        <img
                          src={product.cover_url}
                          alt={product.title || 'Ressource numérique'}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-800 p-6 text-center text-white">
                          <span className="text-sm font-semibold tracking-wide text-indigo-200">
                            {typeLabel || siteName}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-6">
                      {typeLabel && (
                        <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                          {typeLabel}
                        </span>
                      )}

                      <h2 className="mt-3 text-lg font-bold text-slate-900 line-clamp-2">
                        {product.title || 'Ressource sans titre'}
                      </h2>

                      {product.description && (
                        <p className="mt-2 text-sm leading-relaxed text-slate-600 line-clamp-3">
                          {product.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-6 py-4">
                    <span className="text-base font-bold text-slate-900">
                      {priceText}
                    </span>

                    <Link
                      href={`/boutique/${hrefSlug}`}
                      className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
                    >
                      Voir l&apos;offre
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
