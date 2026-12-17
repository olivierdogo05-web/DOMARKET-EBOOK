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
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar siteName={siteName} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        {/* En-tête de la page */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
              Espace client
            </span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Mes achats
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              {userEmail
                ? `Connecté en tant que ${userEmail}. Consultez vos ressources et commandes numériques.`
                : 'Consultez vos ressources et commandes numériques.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/boutique"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              Boutique
            </Link>
            <Link
              href="/assistance"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              Assistance
            </Link>
          </div>
        </div>

        {/* États d'affichage */}
        {!userEmail ? (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">
              Connectez-vous pour voir vos achats
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              Accédez à votre compte pour retrouver vos e-books, formations et
              reçus.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/connexion"
                className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Se connecter
              </Link>
              <Link
                href="/boutique"
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
              >
                Explorer la boutique
              </Link>
            </div>
          </div>
        ) : purchases.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">
              Aucun achat pour le moment
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              Vos commandes effectuées sur {siteName} s&apos;afficheront ici.
            </p>
            <div className="mt-6">
              <Link
                href="/boutique"
                className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Découvrir la boutique
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {purchases.map((item) => {
              const numericAmount =
                typeof item.amount === 'number'
                  ? item.amount
                  : Number(item.amount ?? 0) || 0;
              const statusLabel = item.status || 'Confirmé';

              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 sm:flex-row sm:items-center sm:p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                        {item.product_title ||
                          `Commande #${item.id.slice(0, 8)}`}
                      </h2>
                      <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                        {statusLabel}
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs text-slate-500">
                      Référence : {item.id.slice(0, 8)}
                      {item.created_at
                        ? ` • ${new Date(item.created_at).toLocaleDateString('fr-FR')}`
                        : ''}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                    <span className="text-base font-bold text-indigo-600 sm:text-lg">
                      {formatPrice(numericAmount, currency)}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <Footer siteName={siteName} />
    </div>
  );
}
