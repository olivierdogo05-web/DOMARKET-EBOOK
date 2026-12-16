import 'server-only';

import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { Category, Product, SiteSettings } from '@/types/database';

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

const DEFAULT_SETTINGS: SiteSettings = {
  id: 1,
  store_name: 'DOMARKET EBOOKS',
  slogan: 'Apprenez, découvrez et évoluez grâce aux meilleures ressources numériques.',
  logo_url: null,
  contact_email: null,
  contact_phone: null,
  whatsapp_number: null,
  address_text: null,
  default_currency: 'XOF',
  fedapay_mode: 'sandbox',
  social_links: {},
  about_summary:
    'Plateforme dédiée aux ressources numériques pratiques : e-books, formations vidéo et audio, livres audio, guides et packs complets.',
  google_analytics_id: null,
};

export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('site_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  if (error || !data) {
    return DEFAULT_SETTINGS;
  }

  return {
    ...DEFAULT_SETTINGS,
    ...(data as Partial<SiteSettings>),
    social_links:
      typeof data.social_links === 'object' && data.social_links !== null
        ? data.social_links
        : {},
  };
}

export async function getActiveCategories(): Promise<Category[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });

  if (error || !data) {
    return [];
  }

  return data as Category[];
}

export async function getPublishedProducts(): Promise<Product[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  if (error || !data) {
    return [];
  }

  return (data as Product[]).map((p) => ({
    ...p,
    benefits: Array.isArray(p.benefits) ? p.benefits : [],
  }));
}

export async function getFeaturedReviews(): Promise<PublicReview[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('reviews')
    .select('id, product_id, author_name, author_role, rating, comment, is_featured, created_at')
    .eq('is_approved', true)
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(6);

  if (error || !data) {
    return [];
  }

  return data as PublicReview[];
}

export function formatPrice(amount: number, currency = 'XOF'): string {
  try {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency,
      maximumFractionDigits: currency === 'XOF' || currency === 'XAF' ? 0 : 2,
    }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
}

export function getProductTypeLabel(type: Product['product_type']): string {
  const labels: Record<Product['product_type'], string> = {
    ebook: 'E-book',
    video_course: 'Formation vidéo',
    audio_course: 'Formation audio',
    audiobook: 'Livre audio',
    guide_doc: 'Guide & document',
    bundle: 'Pack numérique',
  };
  return labels[type] ?? type;
}
