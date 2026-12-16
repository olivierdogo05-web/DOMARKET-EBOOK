import Link from 'next/link';
import { ArrowUpRight, BookOpen } from 'lucide-react';
import type { Product } from '@/types/database';
const formatPrice = (price: number, currency?: string) => `${price} ${currency || 'FCFA'}`;
const getProductTypeLabel = (type?: string) => type || 'E-book';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const hasDiscount =
    typeof product.compare_at_price === 'number' &&
    product.compare_at_price > product.price;

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs hover:border-orange-200 hover:shadow-md transition-all">
      <div>
        <Link
          href={`/produits/${product.slug}`}
          className="block overflow-hidden rounded-xl bg-slate-100 aspect-[16/10] mb-3.5"
        >
          {product.cover_image_url ? (
            <img
              src={product.cover_image_url}
              alt={product.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#0F2537] text-white">
              <BookOpen className="h-8 w-8 text-[#EA580C]" />
            </div>
          )}
        </Link>

        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="inline-flex items-center rounded-md bg-orange-50 px-2.5 py-1 text-xs font-bold text-[#EA580C]">
            {getProductTypeLabel(product.product_type)}
          </span>
          {hasDiscount && (
            <span className="rounded-md bg-[#0F2537] px-2 py-0.5 text-[11px] font-semibold text-white">
              Promo
            </span>
          )}
        </div>

        <Link href={`/produits/${product.slug}`}>
          <h3 className="text-base font-bold text-[#0F2537] line-clamp-2 hover:text-[#EA580C] transition-colors">
            {product.title}
          </h3>
        </Link>

        <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">
          {product.short_description || product.description}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <div>
          <span className="text-base font-extrabold text-[#0F2537]">
            {formatPrice(product.price, product.currency)}
          </span>
          {hasDiscount && (
            <span className="ml-2 text-xs line-through text-slate-400">
              {formatPrice(product.compare_at_price!, product.currency)}
            </span>
          )}
        </div>

        <Link
          href={`/produits/${product.slug}`}
          className="inline-flex items-center gap-1 rounded-xl bg-[#0F2537] px-3 py-2 text-xs font-bold text-white hover:bg-[#EA580C] transition-colors"
        >
          Voir
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
