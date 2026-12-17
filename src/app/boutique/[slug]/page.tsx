import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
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
  const badgeLabel = getProductTypeLabel(product.type);
  const formattedPrice = formatPrice(product.price, currency);

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar siteName={siteName} />

      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <Link
            href="/boutique"
            className="inline-flex items-center text-sm font-medium text-indigo-600 hover:underline"
          >
            ← Retour à la boutique
          </Link>

          <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-2">
            <div>
              {product.cover_url ? (
                <img
                  src={product.cover_url}
                  alt={title}
                  className="h-72 w-full rounded-2xl border border-slate-200 object-cover sm:h-80"
                />
              ) : (
                <div className="flex h-72 w-full items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500 sm:h-80">
                  {badgeLabel}
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between">
              <div>
                <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                  {badgeLabel}
                </span>
                <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                  {title}
                </h1>
                <p className="mt-4 text-2xl font-bold text-indigo-600">
                  {formattedPrice}
                </p>

                {product.description && (
                  <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                    {product.description}
                  </p>
                )}
              </div>

              <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-200 pt-6">
                <Link
                  href="/mes-achats"
                  className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Accéder à mes achats
                </Link>
                <Link
                  href="/assistance"
                  className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Poser une question
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer siteName={siteName} />
    </div>
  );
}
