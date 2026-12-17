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
  price?: number | string | null;
  type?: string | null;
  cover_url?: string | null;
  is_published?: boolean | null;
}

export default async function BoutiquePage() {
  const settings = await getSiteSettings();
  const siteName = settings.site_name || 'DOMARKET EBOOKS';
  const currency = settings.currency || 'FCFA';

  let products: BoutiqueProduct[] = [];

  try {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (Array.isArray(data)) {
      products = (data as BoutiqueProduct[]).filter(
        (item) => item.is_published !== false
      );
    }
  } catch {
    products = [];
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar siteName={siteName} />

      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
            <div>
              <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                Catalogue
              </span>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                Boutique
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Explorez les ressources numériques et formations disponibles sur {siteName}.
              </p>
            </div>

            <Link
              href="/mes-achats"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Mes achats
            </Link>
          </div>

          {products.length === 0 ? (
            <div className="mt-10 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center">
              <h2 className="text-base font-semibold text-slate-900">
                Aucun produit publié pour le moment
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Les e-books et formations ajoutés dans votre base Supabase apparaîtront ici dès leur publication.
              </p>
              <Link
                href="/"
                className="mt-5 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Retour à l&apos;accueil
              </Link>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => {
                const title = product.title || 'Ressource numérique';
                const badgeLabel = getProductTypeLabel(product.type);
                const formattedPrice = formatPrice(product.price, currency);

                return (
                  <article
                    key={product.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-300"
                  >
                    <div>
                      {product.cover_url && (
                        <img
                          src={product.cover_url}
                          alt={title}
                          className="mb-4 h-44 w-full rounded-lg object-cover"
                        />
                      )}
                      <span className="inline-block rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        {badgeLabel}
                      </span>
                      <h2 className="mt-3 text-lg font-semibold text-slate-900">
                        {title}
                      </h2>
                      {product.description && (
                        <p className="mt-2 line-clamp-3 text-sm text-slate-600">
                          {product.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                      <span className="text-base font-bold text-indigo-600">
                        {formattedPrice}
                      </span>
                      <Link
                        href={
                          product.slug
                            ? `/boutique/${product.slug}`
                            : `/boutique/${product.id}`
                        }
                        className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        Voir détails
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <Footer siteName={siteName} />
    </div>
  );
}
