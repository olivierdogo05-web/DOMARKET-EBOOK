import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ShopCatalogClient } from '@/components/shop/ShopCatalogClient';
import {
  getActiveCategories,
  getPublishedProducts,
  getSiteSettings,
} from '@/services/storefront.service';

export const dynamic = 'force-dynamic';

interface BoutiquePageProps {
  searchParams: Promise<{
    q?: string;
    categorie?: string;
    type?: string;
    tri?: string;
    promo?: string;
  }>;
}

export default async function BoutiquePage({ searchParams }: BoutiquePageProps) {
  const params = await searchParams;
  const [settings, categories, products] = await Promise.all([
    getSiteSettings(),
    getActiveCategories(),
    getPublishedProducts(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0F2537]">
      <Navbar storeName={settings.store_name} logoUrl={settings.logo_url} />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-10">
        <div className="mb-8 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
            Catalogue numérique
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F2537]">
            Boutique {settings.store_name}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            Parcourez nos e-books, formations vidéo et audio, livres audio, guides et packs complets.
          </p>
        </div>

        <ShopCatalogClient
          products={products}
          categories={categories}
          initialQuery={params.q ?? ''}
          initialCategorySlug={params.categorie ?? ''}
          initialType={params.type ?? ''}
          initialSort={params.tri ?? 'recent'}
          initialPromoOnly={params.promo === '1'}
        />
      </main>

      <Footer settings={settings} />
    </div>
  );
}
