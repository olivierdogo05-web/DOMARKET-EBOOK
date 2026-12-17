import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatPrice, getSiteSettings } from '@/services/storefront.service';

export const dynamic = 'force-dynamic';

interface PurchaseItem {
  id: string;
  product_title?: string | null;
  amount?: number | string | null;
  status?: string | null;
  created_at?: string | null;
}

export default async function MesAchatsPage() {
  const settings = await getSiteSettings();
  const siteName = settings.site_name || 'DOMARKET EBOOKS';
  const currency = settings.currency || 'FCFA';

  let userEmail: string | null = null;
  let purchases: PurchaseItem[] = [];

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      userEmail = user.email ?? null;
      const { data } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (Array.isArray(data)) {
        purchases = data as PurchaseItem[];
      }
    }
  } catch {
    purchases = [];
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar siteName={siteName} />

      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="border-b border-slate-200 pb-6">
            <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              Espace client
            </span>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Mes achats
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {userEmail
                ? `Connecté en tant que ${userEmail}`
                : 'Consultez vos ressources et commandes numériques.'}
            </p>
          </div>

          {!userEmail ? (
            <div className="mt-10 rounded-xl border border-slate-200 bg-slate-50 px-6 py-12 text-center">
              <h2 className="text-base font-semibold text-slate-900">
                Connectez-vous pour voir vos achats
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Accédez à votre compte pour retrouver vos e-books, formations et reçus.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link
                  href="/connexion"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Se connecter
                </Link>
                <Link
                  href="/boutique"
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Explorer la boutique
                </Link>
              </div>
            </div>
          ) : purchases.length === 0 ? (
            <div className="mt-10 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
              <h2 className="text-base font-semibold text-slate-900">
                Aucun achat pour le moment
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Vos commandes effectuées sur {siteName} s&apos;afficheront ici.
              </p>
              <Link
                href="/boutique"
                className="mt-5 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Découvrir la boutique
              </Link>
            </div>
          ) : (
            <div className="mt-8 space-y-4">
              {purchases.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      {item.product_title || `Commande #${item.id.slice(0, 8)}`}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Statut : {item.status || 'Confirmé'}
                    </p>
                  </div>
                  <div className="text-base font-bold text-indigo-600">
                    {formatPrice(item.amount, currency)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer siteName={siteName} />
    </div>
  );
}
