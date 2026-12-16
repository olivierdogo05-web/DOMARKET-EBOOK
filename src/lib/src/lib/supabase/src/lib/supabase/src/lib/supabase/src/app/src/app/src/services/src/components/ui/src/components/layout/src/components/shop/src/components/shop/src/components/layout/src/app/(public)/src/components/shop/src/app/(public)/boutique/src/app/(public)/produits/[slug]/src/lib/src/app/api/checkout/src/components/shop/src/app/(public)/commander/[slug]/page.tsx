import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CheckoutFormClient } from '@/components/shop/CheckoutFormClient';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getSiteSettings } from '@/services/storefront.service';
import type { Product } from '@/types/database';

export const dynamic = 'force-dynamic';

interface CommanderPageProps {
  params: Promise<{ slug: string }>;
}

export default async function CommanderPage({ params }: CommanderPageProps) {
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

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let defaultName = '';
  const defaultEmail = user?.email ?? '';

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .maybeSingle();
    defaultName = profile?.full_name ?? '';
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0F2537]">
      <Navbar storeName={settings.store_name} logoUrl={settings.logo_url} />

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-8 sm:py-12 space-y-6">
        <Link
          href={`/produits/${slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-[#EA580C]"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour à la fiche produit
        </Link>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
            Finalisation de commande
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F2537] mt-1">
            Commander : {(productData as Product).title}
          </h1>
        </div>

        <CheckoutFormClient
          product={productData as Product}
          defaultEmail={defaultEmail}
          defaultName={defaultName}
        />
      </main>

      <Footer settings={settings} />
    </div>
  );
}
