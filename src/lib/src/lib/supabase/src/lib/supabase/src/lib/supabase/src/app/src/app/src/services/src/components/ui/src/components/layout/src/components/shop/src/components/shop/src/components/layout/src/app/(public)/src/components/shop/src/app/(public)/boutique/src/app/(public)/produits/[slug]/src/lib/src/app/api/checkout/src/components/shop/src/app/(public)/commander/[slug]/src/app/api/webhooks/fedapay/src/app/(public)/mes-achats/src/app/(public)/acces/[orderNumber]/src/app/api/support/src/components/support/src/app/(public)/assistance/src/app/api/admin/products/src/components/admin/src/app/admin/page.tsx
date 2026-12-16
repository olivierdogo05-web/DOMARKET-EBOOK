import Link from 'next/link';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { NewProductForm } from '@/components/admin/NewProductForm';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatPrice, getSiteSettings } from '@/services/storefront.service';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const settings = await getSiteSettings();
  const supabaseServer = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabaseServer.auth.getUser();

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-white text-[#0F2537]">
        <Navbar storeName={settings.store_name} logoUrl={settings.logo_url} />
        <main className="flex-1 mx-auto w-full max-w-2xl px-4 py-16 text-center space-y-4">
          <ShieldAlert className="h-10 w-10 text-[#EA580C] mx-auto" />
          <h1 className="text-2xl font-extrabold text-[#0F2537]">
            Connexion requise pour l’administration
          </h1>
          <p className="text-sm text-slate-600">
            Connectez-vous à votre compte administrateur Supabase pour accéder au tableau de bord de {settings.store_name}.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0F2537] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#EA580C]"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour à l’accueil
          </Link>
        </main>
        <Footer settings={settings} />
      </div>
    );
  }

  const { data: profile } = await supabaseServer
    .from('profiles')
    .select('role, full_name')
    .eq('id', user.id)
    .maybeSingle();

  const role = String(profile?.role ?? 'customer');
  const isStaff = role === 'admin' || role === 'staff';

  if (!isStaff) {
    return (
      <div className="min-h-screen flex flex-col bg-white text-[#0F2537]">
        <Navbar storeName={settings.store_name} logoUrl={settings.logo_url} />
        <main className="flex-1 mx-auto w-full max-w-2xl px-4 py-16 text-center space-y-4">
          <ShieldAlert className="h-10 w-10 text-red-600 mx-auto" />
          <h1 className="text-2xl font-extrabold text-[#0F2537]">
            Accès réservé à l’équipe
          </h1>
          <p className="text-sm text-slate-600">
            Votre compte actuel ({user.email}) n’a pas le rôle administrateur requis.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0F2537] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#EA580C]"
          >
            Retour à l’accueil
          </Link>
        </main>
        <Footer settings={settings} />
      </div>
    );
  }

  const admin = createSupabaseAdminClient();

  const [{ data: products }, { data: orders }, { data: threads }] = await Promise.all([
    admin
      .from('products')
      .select('id, title, product_type, price, currency, sales_count, is_published, created_at')
      .order('created_at', { ascending: false }),
    admin
      .from('orders')
      .select('id, order_number, customer_name, customer_email, total_amount, currency, status, created_at')
      .order('created_at', { ascending: false })
      .limit(20),
    admin
      .from('support_threads')
      .select('id, thread_code, visitor_name, visitor_email, subject, status, updated_at')
      .order('updated_at', { ascending: false })
      .limit(15),
  ]);

  const paidOrders = (orders ?? []).filter((o) => o.status === 'paid');
  const totalRevenue = paidOrders.reduce((sum, o) => sum + Number(o.total_amount ?? 0), 0);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50 text-[#0F2537]">
      <Navbar storeName={settings.store_name} logoUrl={settings.logo_url} />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
              Administration • {settings.store_name}
            </p>
            <h1 className="text-3xl font-extrabold text-[#0F2537] mt-1">
              Tableau de bord boutique
            </h1>
          </div>
          <Link
            href="/boutique"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#0F2537] hover:border-[#EA580C]"
          >
            Voir la boutique publique →
          </Link>
        </div>

        {/* Indicateurs réels */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-bold text-slate-500">Revenu encaissé (payé)</p>
            <p className="mt-1.5 text-2xl font-extrabold text-[#0F2537]">
              {formatPrice(totalRevenue, settings.default_currency)}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-bold text-slate-500">Commandes payées</p>
            <p className="mt-1.5 text-2xl font-extrabold text-[#0F2537]">
              {paidOrders.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-bold text-slate-500">Produits au catalogue</p>
            <p className="mt-1.5 text-2xl font-extrabold text-[#0F2537]">
              {(products ?? []).length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-bold text-slate-500">Fils d’assistance</p>
            <p className="mt-1.5 text-2xl font-extrabold text-[#0F2537]">
              {(threads ?? []).length}
            </p>
          </div>
        </div>

        {/* Formulaire de publication */}
        <NewProductForm />

        {/* Dernières commandes */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-[#0F2537]">
            Commandes récentes
          </h2>
          {(orders ?? []).length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
                    <th className="py-2.5 pr-4">Référence</th>
                    <th className="py-2.5 pr-4">Client</th>
                    <th className="py-2.5 pr-4">Montant</th>
                    <th className="py-2.5 pr-4">Statut</th>
                    <th className="py-2.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(orders ?? []).map((ord) => (
                    <tr key={ord.id}>
                      <td className="py-3 pr-4 font-bold text-[#0F2537]">{ord.order_number}</td>
                      <td className="py-3 pr-4 text-slate-700">
                        {ord.customer_name} ({ord.customer_email})
                      </td>
                      <td className="py-3 pr-4 font-bold text-[#0F2537]">
                        {formatPrice(Number(ord.total_amount), ord.currency)}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            ord.status === 'paid'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {ord.status}
                        </span>
                      </td>
                      <td className="py-3 text-xs text-slate-500">
                        {new Date(ord.created_at).toLocaleDateString('fr-FR')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-500">Aucune commande enregistrée pour le moment.</p>
          )}
        </section>

        {/* Fils d'assistance */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-[#0F2537]">
            Messages &amp; questions clients
          </h2>
          {(threads ?? []).length > 0 ? (
            <div className="divide-y divide-slate-100">
              {(threads ?? []).map((th) => (
                <div
                  key={th.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm"
                >
                  <div>
                    <span className="font-bold text-[#EA580C] mr-2">{th.thread_code}</span>
                    <span className="font-bold text-[#0F2537]">{th.subject}</span>
                    <span className="text-slate-500 ml-2">
                      — {th.visitor_name} ({th.visitor_email})
                    </span>
                  </div>
                  <Link
                    href={`/assistance?suivi=${encodeURIComponent(th.thread_code)}`}
                    className="text-xs font-bold text-[#0F2537] hover:text-[#EA580C]"
                  >
                    Ouvrir le fil →
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">Aucun message client pour le moment.</p>
          )}
        </section>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
