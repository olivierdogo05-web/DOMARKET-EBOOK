import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  MessageCircle,
  ShoppingCart,
  User,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  formatPrice,
  getProductTypeLabel,
  getSiteSettings,
} from '@/services/storefront.service';
import type { CourseModule, Lesson, Product } from '@/types/database';

export const dynamic = 'force-dynamic';

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { slug } = await params;
  const settings = await getSiteSettings();
  const supabase = await createSupabaseServerClient();

  const { data: productData } = await supabase
    .from('products')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  if (!productData) {
    notFound();
  }

  const product: Product = {
    ...(productData as Product),
    benefits: Array.isArray((productData as Product).benefits)
      ? (productData as Product).benefits
      : [],
  };

  const { data: modulesData } = await supabase
    .from('course_modules')
    .select('*')
    .eq('course_id', product.id)
    .order('sort_order', { ascending: true });

  const modules = (modulesData ?? []) as CourseModule[];
  let lessons: Lesson[] = [];

  if (modules.length > 0) {
    const moduleIds = modules.map((m) => m.id);
    const { data: lessonsData } = await supabase
      .from('lessons')
      .select('*')
      .in('module_id', moduleIds)
      .order('sort_order', { ascending: true });
    lessons = (lessonsData ?? []) as Lesson[];
  }

  const hasDiscount =
    typeof product.compare_at_price === 'number' &&
    product.compare_at_price > product.price;

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0F2537]">
      <Navbar storeName={settings.store_name} logoUrl={settings.logo_url} />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 sm:py-12">
        <div className="mb-6">
          <Link
            href="/boutique"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-[#EA580C]"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour à la boutique
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Visuel et description */}
          <div className="lg:col-span-7 space-y-6">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 aspect-[16/10]">
              {product.cover_image_url ? (
                <img
                  src={product.cover_image_url}
                  alt={product.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#0F2537] text-white">
                  <BookOpen className="h-12 w-12 text-[#EA580C]" />
                </div>
              )}
            </div>

            <div className="space-y-3">
              <h2 className="text-xl font-extrabold text-[#0F2537]">
                À propos de cette ressource
              </h2>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>

            {product.benefits.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-3">
                <h3 className="text-base font-extrabold text-[#0F2537]">
                  Ce que vous allez obtenir
                </h3>
                <ul className="space-y-2">
                  {product.benefits.map((benefit, index) => (
                    <li key={index} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="h-4 w-4 text-[#EA580C] shrink-0 mt-0.5" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {product.detailed_content && (
              <div className="space-y-2">
                <h3 className="text-base font-extrabold text-[#0F2537]">
                  Contenu détaillé
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {product.detailed_content}
                </p>
              </div>
            )}

            {modules.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-lg font-extrabold text-[#0F2537]">
                  Programme ({lessons.length} {lessons.length > 1 ? 'éléments' : 'élément'})
                </h3>
                <div className="space-y-3">
                  {modules.map((mod, mIdx) => {
                    const modLessons = lessons.filter((l) => l.module_id === mod.id);
                    return (
                      <div
                        key={mod.id}
                        className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2"
                      >
                        <p className="text-sm font-extrabold text-[#0F2537]">
                          Module {mIdx + 1} : {mod.title}
                        </p>
                        {mod.description && (
                          <p className="text-xs text-slate-600">{mod.description}</p>
                        )}
                        {modLessons.length > 0 && (
                          <ul className="pt-1 space-y-1.5 text-xs text-slate-700">
                            {modLessons.map((les) => (
                              <li
                                key={les.id}
                                className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2"
                              >
                                <span>{les.title}</span>
                                {les.is_preview && (
                                  <span className="rounded bg-orange-100 px-2 py-0.5 font-bold text-[#EA580C]">
                                    Aperçu
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Encadré d'achat */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-orange-50 px-3 py-1 text-xs font-bold text-[#EA580C]">
                {getProductTypeLabel(product.product_type)}
              </span>
              {hasDiscount && (
                <span className="rounded-md bg-[#0F2537] px-2.5 py-1 text-xs font-bold text-white">
                  Offre spéciale
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F2537] leading-tight">
              {product.title}
            </h1>

            {product.short_description && (
              <p className="text-sm text-slate-600 leading-relaxed">
                {product.short_description}
              </p>
            )}

            <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-600 border-y border-slate-100 py-3">
              <span className="inline-flex items-center gap-1.5">
                <User className="h-4 w-4 text-[#EA580C]" />
                {product.author_name}
              </span>
              {product.duration_label && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-[#EA580C]" />
                  {product.duration_label}
                </span>
              )}
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-[#0F2537]">
                {formatPrice(product.price, product.currency)}
              </span>
              {hasDiscount && (
                <span className="text-sm line-through text-slate-400">
                  {formatPrice(product.compare_at_price!, product.currency)}
                </span>
              )}
            </div>

            <div className="space-y-2.5 pt-1">
              <Link
                href={`/commander/${product.slug}`}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#C2410C] transition-colors"
              >
                <ShoppingCart className="h-4 w-4" />
                Acheter maintenant
              </Link>

              <Link
                href={`/assistance?produit=${encodeURIComponent(product.slug)}&titre=${encodeURIComponent(product.title)}`}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#0F2537] bg-white px-5 py-3 text-sm font-bold text-[#0F2537] hover:bg-slate-50 transition-colors"
              >
                <MessageCircle className="h-4 w-4 text-[#EA580C]" />
                Poser une question
              </Link>
            </div>

            <p className="text-xs text-slate-500 text-center">
              Achat possible avec ou sans création de compte • Livraison immédiate après paiement
            </p>
          </aside>
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
