import Link from 'next/link';
import {
  ArrowRight,
  CreditCard,
  DownloadCloud,
  SearchCheck,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ProductCard } from '@/components/shop/ProductCard';
import { HomeFaq } from '@/components/shop/HomeFaq';
import {
  getActiveCategories,
  getFeaturedReviews,
  getPublishedProducts,
  getSiteSettings,
} from '@/services/storefront.service';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [settings, categories, products, reviews] = await Promise.all([
    getSiteSettings(),
    getActiveCategories(),
    getPublishedProducts(),
    getFeaturedReviews(),
  ]);

  const popularProducts = products.filter((p) => p.is_popular).slice(0, 6);
  const newProducts = products.filter((p) => p.is_new).slice(0, 6);
  const promoProducts = products
    .filter(
      (p) => typeof p.compare_at_price === 'number' && p.compare_at_price > p.price
    )
    .slice(0, 6);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0F2537]">
      <Navbar storeName={settings.store_name} logoUrl={settings.logo_url} />

      <main className="flex-1">
        {/* Bannière principale */}
        <section className="border-b border-slate-200 bg-gradient-to-b from-orange-50/70 to-white py-12 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 grid gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F2537] px-3.5 py-1 text-xs font-bold text-white">
                <Sparkles className="h-3.5 w-3.5 text-[#EA580C]" />
                {settings.store_name}
              </span>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0F2537] leading-[1.15]">
                {settings.slogan}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl">
                {settings.about_summary}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/boutique"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#EA580C] px-5 py-3 text-sm font-bold text-white hover:bg-[#C2410C] transition-colors"
                >
                  Découvrir la boutique
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/assistance"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#0F2537] bg-white px-5 py-3 text-sm font-bold text-[#0F2537] hover:bg-slate-50 transition-colors"
                >
                  Discuter avant d’acheter
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-[#0F2537] p-6 text-white shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-orange-300">
                Formats disponibles
              </p>
              <h2 className="mt-1 text-xl font-extrabold">
                Des contenus concrets, livrés sans attente
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-200">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#EA580C] shrink-0" />
                  E-books (PDF, EPUB), guides &amp; packs numériques
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#EA580C] shrink-0" />
                  Formations vidéo, formations audio &amp; livres audio
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#EA580C] shrink-0" />
                  Achat simple avec ou sans création de compte
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Catégories */}
        <section className="py-12 mx-auto max-w-6xl px-4">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-[#0F2537]">Catégories</h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Explorez nos thématiques et trouvez la ressource adaptée à votre objectif.
              </p>
            </div>
            <Link
              href="/boutique"
              className="text-sm font-bold text-[#EA580C] hover:underline"
            >
              Tout voir →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/boutique?categorie=${encodeURIComponent(cat.slug)}`}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-bold text-[#0F2537] hover:border-[#EA580C] hover:bg-orange-50/50 transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>

        {/* Produits populaires */}
        {popularProducts.length > 0 && (
          <section className="py-10 bg-slate-50/70 border-y border-slate-200/70">
            <div className="mx-auto max-w-6xl px-4">
              <div className="flex items-center justify-between gap-4 mb-6">
                <h2 className="text-2xl font-extrabold text-[#0F2537]">
                  Produits populaires
                </h2>
                <Link href="/boutique?tri=populaires" className="text-sm font-bold text-[#EA580C] hover:underline">
                  Voir plus →
                </Link>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {popularProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Nouveautés */}
        {newProducts.length > 0 && (
          <section className="py-12 mx-auto max-w-6xl px-4">
            <div className="flex items-center justify-between gap-4 mb-6">
              <h2 className="text-2xl font-extrabold text-[#0F2537]">Nouveautés</h2>
              <Link href="/boutique?tri=nouveautes" className="text-sm font-bold text-[#EA580C] hover:underline">
                Voir plus →
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {newProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {/* Promotions */}
        {promoProducts.length > 0 && (
          <section className="py-10 bg-orange-50/40 border-y border-orange-100">
            <div className="mx-auto max-w-6xl px-4">
              <div className="flex items-center justify-between gap-4 mb-6">
                <h2 className="text-2xl font-extrabold text-[#0F2537]">Promotions</h2>
                <Link href="/boutique?promo=1" className="text-sm font-bold text-[#EA580C] hover:underline">
                  Voir les offres →
                </Link>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {promoProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Comment fonctionne l'achat */}
        <section className="py-12 mx-auto max-w-6xl px-4">
          <h2 className="text-2xl font-extrabold text-[#0F2537] mb-6">
            Comment fonctionne l’achat ?
          </h2>
          <div className="grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 p-5">
              <SearchCheck className="h-6 w-6 text-[#EA580C] mb-3" />
              <h3 className="font-bold text-base text-[#0F2537]">1. Choisissez votre ressource</h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Consultez les détails, le programme ou posez vos questions avant de commander.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 p-5">
              <CreditCard className="h-6 w-6 text-[#EA580C] mb-3" />
              <h3 className="font-bold text-base text-[#0F2537]">2. Payez en toute sécurité</h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Réglez via FedaPay avec ou sans création de compte préalable.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 p-5">
              <DownloadCloud className="h-6 w-6 text-[#EA580C] mb-3" />
              <h3 className="font-bold text-base text-[#0F2537]">3. Accédez immédiatement</h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Téléchargez vos fichiers ou suivez vos formations sur le site et via votre lien sécurisé par e-mail.
              </p>
            </div>
          </div>
        </section>

        {/* Témoignages (uniquement si approuvés en base) */}
        {reviews.length > 0 && (
          <section className="py-12 bg-slate-50/70 border-y border-slate-200/70">
            <div className="mx-auto max-w-6xl px-4">
              <h2 className="text-2xl font-extrabold text-[#0F2537] mb-6">
                Témoignages
              </h2>
              <div className="grid gap-5 md:grid-cols-3">
                {reviews.map((rev) => (
                  <blockquote
                    key={rev.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3"
                  >
                    <p className="text-sm text-slate-700 leading-relaxed">
                      « {rev.comment} »
                    </p>
                    <footer className="text-xs font-bold text-[#0F2537]">
                      {rev.author_name}
                      {rev.author_role ? (
                        <span className="font-normal text-slate-500"> — {rev.author_role}</span>
                      ) : null}
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* FAQ */}
        <section className="py-12 mx-auto max-w-6xl px-4">
          <h2 className="text-2xl font-extrabold text-[#0F2537] mb-6">
            Questions fréquentes (FAQ)
          </h2>
          <HomeFaq />
        </section>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
