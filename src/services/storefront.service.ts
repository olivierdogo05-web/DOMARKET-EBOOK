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

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase.from('site_settings').select('*').limit(1).maybeSingle();
    return (data as SiteSettings) || ({ site_name: 'DOMARKET EBOOKS', currency: 'XOF' } as SiteSettings);
  } catch {
    return { site_name: 'DOMARKET EBOOKS', currency: 'XOF' } as SiteSettings;
  }
}

export function formatPrice(price: number | string | null | undefined, currency = 'FCFA'): string {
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
