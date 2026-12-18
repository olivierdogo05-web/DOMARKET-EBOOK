import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CheckoutForm } from '@/components/boutique/CheckoutForm';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  formatPrice,
  getProductTypeLabel,
  getSiteSettings,
} from '@/services/storefront.service';

export const dynamic = 'force-dynamic';

interface ProductDetail {
  id: string;
  title?: string | null;
  slug?: string | null;
  description?: string | null;
  price?: number | string | null;
  type?: string | null;
  cover_url?: string | null;
  is_published?: boolean | null;
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const settings = await getSiteSettings();
  const siteName = settings.site_name || 'Domarket ebook';
  const currency = settings.currency || 'FCFA';

  let product: ProductDetail | null = null;

  try {
    const supabase = await createSupabaseServerClient();

    const { data: bySlug } = await supabase
      .from('products')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (bySlug) {
      product = bySlug as ProductDetail;
    } else {
      const { data: byId } = await supabase
        .from('products')
        .select('*')
        .eq('id', slug)
        .maybeSingle();

      if (byId) {
        product = byId as ProductDetail;
      }
    }
  } catch {
    product = null;
  }

  if (!product || product.is_published === false) {
    notFound();
  }

  const title = product.title || 'Ressource numérique';
  const badgeLabel = getProductTypeLabel(product.type ?? undefined);
  const numericPrice =
    typeof product.price === 'number'
      ? product.price
      : Number(product.price ?? 0) || 0;
  const formattedPrice = formatPrice(numericPrice, currency);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar siteName={siteName} />

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <Link
            href="/boutique"
            className="inline-flex items-center text-sm font-medium text-indigo-600 transition hover:text-indigo-700 hover:underline"
          >
            &larr; Retour à la boutique
          </Link>

          <div className="mt-6 grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-2 lg:p-8">
            {/* Visuel de la ressource */}
            <div className="flex flex-col justify-between">
              {product.cover_url ? (
                <img
                  src={product.cover_url}
                  alt={title}
                  className="h-72 w-full rounded-2xl border border-slate-200 object-cover shadow-xs sm:h-96"
                />
              ) : (
                <div className="flex h-72 w-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 p-6 text-center text-white sm:h-96">
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-indigo-200">
                    {siteName}
                  </span>
                  <span className="mt-4 text-lg font-bold">
                    {badgeLabel || 'Ressource numérique'}
                  </span>
                </div>
              )}

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-600">
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <p className="font-semibold text-slate-900">Format pratique</p>
                  <p className="mt-0.5 text-slate-500">
                    Consultation simple sur mobile et ordinateur
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <p className="font-semibold text-slate-900">Suivi &amp; aide</p>
                  <p className="mt-0.5 text-slate-500">
                    Retrouvez vos achats dans votre espace client
                  </p>
                </div>
              </div>
            </div>

            {/* Détails et actions */}
            <div className="flex flex-col justify-between">
              <div>
                {badgeLabel && (
                  <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
                    {badgeLabel}
                  </span>
                )}

                <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {title}
                </h1>

                <div className="mt-4 flex items-baseline gap-3">
                  <p className="text-2xl font-bold text-indigo-600 sm:text-3xl">
                    {formattedPrice}
                  </p>
                </div>

                {product.description && (
                  <div className="mt-6 border-t border-slate-100 pt-5">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      À propos de cette ressource
                    </h2>
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600 sm:text-base">
                      {product.description}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-8 space-y-4 border-t border-slate-200 pt-6">
                <CheckoutForm
                  productId={product.id}
                  formattedPrice={formattedPrice}
                />

                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/mes-achats"
                    className="inline-flex flex-1 items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
                  >
                    Accéder à mes achats
                  </Link>
                  <Link
                    href="/assistance"
                    className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
                  >
                    Poser une question
                  </Link>
                </div>

                <p className="text-xs text-slate-500">
                  Une question avant de commander ? Notre équipe vous répond sur
                  la page{' '}
                  <Link
                    href="/assistance"
                    className="font-medium text-indigo-600 hover:underline"
                  >
                    Assistance
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer siteName={siteName} />
    </div>
  );
}
