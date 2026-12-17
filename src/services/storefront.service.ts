import 'server-only';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { Category, Product, SiteSettings } from '@/types/database';

export type { Category, Product, SiteSettings };

export interface PublicReview {
  id: string;
  product_id: string | null;
  author_name: string;
  author_role: string | null;
  rating: number;
  comment: string;
  is_featured: boolean;
  created_at: string;
}

export interface StorefrontSettings {
  site_name: string;
  currency: string;
  [key: string]: unknown;
}

export async function getSiteSettings(): Promise<StorefrontSettings> {
  const fallback: StorefrontSettings = {
    site_name: 'DOMARKET EBOOKS',
    currency: 'XOF',
  };

  try {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase.from('site_settings').select('*').limit(1).maybeSingle();
    if (!data) return fallback;

    const row = data as Record<string, unknown>;
    return {
      ...row,
      site_name:
        (typeof row.store_name === 'string' && row.store_name) ||
        (typeof row.site_name === 'string' && row.site_name) ||
        fallback.site_name,
      currency:
        (typeof row.currency === 'string' && row.currency) || fallback.currency,
    };
  } catch {
    return fallback;
  }
}

export function formatPrice(
  price: number | string | null | undefined,
  currency = 'FCFA'
): string {
  if (price === null || price === undefined || price === '') return `0 ${currency}`;
  const numeric = typeof price === 'number' ? price : Number(price);
  if (Number.isNaN(numeric)) return `${String(price)} ${currency}`;
  return `${numeric.toLocaleString('fr-FR')} ${currency}`;
}

export function getProductTypeLabel(type?: string | null): string {
  if (!type) return 'E-book';
  const labels: Record<string, string> = {
    ebook: 'E-book',
    video_course: 'Formation vidéo',
    audio_course: 'Formation audio',
    audiobook: 'Livre audio',
    guide_doc: 'Guide / Document',
    bundle: 'Pack complet',
  };
  return labels[type.toLowerCase()] || type;
}
