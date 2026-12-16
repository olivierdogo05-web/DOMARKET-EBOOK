'use client';

import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type { Category, Product } from '@/types/database';
const getProductTypeLabel = (type?: string) => type || 'E-book';
const ProductCard = ({ product }: { product: any }) => (
  <div>{product?.title || 'E-book'}</div>
);

interface ShopCatalogClientProps {
  products: Product[];
  categories: Category[];
  initialQuery?: string;
  initialCategorySlug?: string;
  initialType?: string;
  initialSort?: string;
  initialPromoOnly?: boolean;
}

const PRODUCT_TYPES: Product['product_type'][] = [
  'ebook',
  'video_course',
  'audio_course',
  'audiobook',
  'guide_doc',
  'bundle',
];

export function ShopCatalogClient({
  products,
  categories,
  initialQuery = '',
  initialCategorySlug = '',
  initialType = '',
  initialSort = 'recent',
  initialPromoOnly = false,
}: ShopCatalogClientProps) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategorySlug);
  const [selectedType, setSelectedType] = useState(initialType);
  const [sortBy, setSortBy] = useState(initialSort);
  const [promoOnly, setPromoOnly] = useState(initialPromoOnly);

  const categorySlugById = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c) => map.set(c.id, c.slug));
    return map;
  }, [categories]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = products.filter((p) => {
      if (selectedCategory) {
        const catSlug = p.category_id ? categorySlugById.get(p.category_id) : '';
        if (catSlug !== selectedCategory) return false;
      }

      if (selectedType && p.product_type !== selectedType) {
        return false;
      }

      if (promoOnly) {
        const hasPromo =
          typeof p.compare_at_price === 'number' && p.compare_at_price > p.price;
        if (!hasPromo) return false;
      }

      if (q) {
        const haystack = [
          p.title,
          p.short_description ?? '',
          p.description,
          p.author_name,
          getProductTypeLabel(p.product_type),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price_asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price_desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'populaires') {
      sorted.sort((a, b) => Number(b.is_popular) - Number(a.is_popular) || b.sales_count - a.sales_count);
    } else if (sortBy === 'nouveautes') {
      sorted.sort((a, b) => Number(b.is_new) - Number(a.is_new) || b.created_at.localeCompare(a.created_at));
    } else {
      sorted.sort((a, b) => b.created_at.localeCompare(a.created_at));
    }

    return sorted;
  }, [products, query, selectedCategory, selectedType, promoOnly, sortBy, categorySlugById]);

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('');
    setSelectedType('');
    setSortBy('recent');
    setPromoOnly(false);
  };

  const hasActiveFilters = Boolean(
    query.trim() || selectedCategory || selectedType || promoOnly || sortBy !== 'recent'
  );

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4 shadow-xs">
        <div className="grid gap-3 md:grid-cols-12 items-center">
          <div className="md:col-span-6 flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-[#EA580C] focus-within:bg-white">
            <Search className="h-4 w-4 text-slate-400 mr-2 shrink-0" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher par titre, auteur, thème..."
              aria-label="Rechercher un produit"
              className="w-full bg-transparent text-sm text-[#0F2537] placeholder:text-slate-400 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filtrer par catégorie"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-[#0F2537] focus:border-[#EA580C] focus:outline-none"
            >
              <option value="">Toutes les catégories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Trier les produits"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-[#0F2537] focus:border-[#EA580C] focus:outline-none"
            >
              <option value="recent">Plus récents</option>
              <option value="populaires">Populaires</option>
              <option value="nouveautes">Nouveautés</option>
              <option value="price_asc">Prix croissant</option>
              <option value="price_desc">Prix décroissant</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 mr-1">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Format :
            </span>
            <button
              type="button"
              onClick={() => setSelectedType('')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                selectedType === ''
                  ? 'bg-[#0F2537] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Tous
            </button>
            {PRODUCT_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setSelectedType(selectedType === t ? '' : t)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  selectedType === t
                    ? 'bg-[#EA580C] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {getProductTypeLabel(t)}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0F2537] cursor-pointer">
              <input
                type="checkbox"
                checked={promoOnly}
                onChange={(e) => setPromoOnly(e.target.checked)}
                className="rounded border-slate-300 text-[#EA580C] focus:ring-[#EA580C]"
              />
              Promotions uniquement
            </label>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                <X className="h-3.5 w-3.5" />
                Réinitialiser
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-sm text-slate-600">
        <span>
          <strong className="text-[#0F2537]">{filteredProducts.length}</strong>{' '}
          {filteredProducts.length > 1 ? 'ressources trouvées' : 'ressource trouvée'}
        </span>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center space-y-3">
          <p className="text-base font-bold text-[#0F2537]">
            Aucune ressource ne correspond à vos critères
          </p>
          <p className="text-sm text-slate-600">
            Essayez un autre mot-clé ou réinitialisez les filtres.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#EA580C] px-4 py-2 text-sm font-bold text-white hover:bg-[#C2410C]"
          >
            Voir toutes les ressources
          </button>
        </div>
      )}
    </div>
  );
}
