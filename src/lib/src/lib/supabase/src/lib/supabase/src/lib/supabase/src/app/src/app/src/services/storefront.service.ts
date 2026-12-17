export type Category = Record<string, unknown>;
export type Product = Record<string, unknown>;
export type SiteSettings = Record<string, unknown>;
export interface PublicReview {
  id?: string;
  [key: string]: unknown;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  return {};
}

export function formatPrice(price: number | string | null | undefined): string {
  if (price === null || price === undefined) return '0';
  return String(price);
}

export function getProductTypeLabel(type?: string | null): string {
  return type || 'Produit';
}
