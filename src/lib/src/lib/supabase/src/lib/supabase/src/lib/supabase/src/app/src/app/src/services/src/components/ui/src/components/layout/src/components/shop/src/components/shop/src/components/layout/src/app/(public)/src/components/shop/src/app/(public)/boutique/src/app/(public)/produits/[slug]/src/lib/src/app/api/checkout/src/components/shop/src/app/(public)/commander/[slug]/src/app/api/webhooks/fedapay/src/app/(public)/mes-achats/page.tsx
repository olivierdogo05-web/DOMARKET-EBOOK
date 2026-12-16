import Link from 'next/link';
import { CheckCircle2, Clock, PackageCheck, Search } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getFedaPayBaseUrl, getFedaPaySecretKey } from '@/lib/fedapay';
import {
  formatPrice,
  getProductTypeLabel,
  getSiteSettings,
} from '@/services/storefront.service';

export const dynamic = 'force-dynamic';

interface MesAchatsPageProps {
  searchParams: Promise<{
    commande?: string;
    email?: string;
    id?: string;
  }>;
}

export default async function MesAchatsPage({ searchParams }: MesAchatsPageProps) {
  const params = await searchParams;
  const settings = await getSiteSettings();
  const supabaseServer = await createSupabaseServerClient();
  const admin = createSupabaseAdminClient();

  const {
    data: { user },
  } = await supabaseServer.auth.getUser();

  const orderNumberQuery = (params.commande ?? '').trim().toUpperCase();
  const emailQuery = (params.email ?? user?.email ?? '').trim().toLowerCase();

  // Si un numéro de commande + e-mail sont fournis, on vérifie aussi le statut FedaPay en direct
  if (orderNumberQuery && emailQuery) {
    const { data: targetOrder } = await admin
      .from('orders')
      .select('id, status')
      .eq('order_number', orderNumberQuery)
      .eq('customer_email', emailQuery)
      .maybeSingle();

    if (targetOrder && targetOrder.status === 'pending') {
      const { data: payment } = await admin
        .from('payments')
        .select('id, provider_transaction_id')
        .eq('order_id', targetOrder.id)
        .eq('provider', 'fedapay')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (payment?.provider_transaction_id) {
        try {
          const secretKey = getFedaPaySecretKey();
          const baseUrl = getFedaPayBaseUrl(settings.fedapay_mode);
          const verifyRes = await fetch(
            `${baseUrl}/transactions/${payment.provider_transaction_id}`,
            {
              headers: {
                Authorization: `Bearer ${secretKey}`,
                'Content-Type': 'application/json',
              },
              cache: 'no-store',
            }
          );

          if (verifyRes.ok) {
            const verifyJson = await verifyRes.json();
            const tx =
              verifyJson?.v1?.transaction ?? verifyJson?.transaction ?? verifyJson;
            const txStatus = String(tx?.status ?? '').toLowerCase();

            if (
              txStatus === 'approved' ||
              txStatus === 'transferred' ||
              txStatus === 'completed'
            ) {
              const nowIso = new Date().toISOString();
              await admin
                .from('payments')
                .update({ status: 'approved', raw_payload: tx, updated_at: nowIso })
                .eq('id', payment.id);

              await admin
                .from('orders')
                .update({
                  status: 'paid',
                  delivery_status: 'delivered',
                  paid_at: nowIso,
                  delivered_at: nowIso,
                  updated_at: nowIso,
                })
                .eq('id', targetOrder.id);
            }
          }
        } catch {
          // Le webhook prendra le relais si l'appel direct échoue
        }
      }
    }
  }

  let ordersList: Array<{
    id: string;
    order_number: string;
    customer_email: string;
    customer_name: string;
    total_amount: number;
    currency: string;
    status: string;
    delivery_status: string;
    created_at: string;
    items: Array<{
      id: string;
      product_id: string | null;
      product_title_snapshot: string;
      product_type_snapshot: string;
    }>;
  }> = [];

  if (user) {
    const { data: userOrders } = await admin
      .from('orders')
      .select('*')
      .or(`customer_id.eq.${user.id},customer_email.eq.${(user.email ?? '').toLowerCase()}`)
      .order('created_at', { ascending: false });

    if (userOrders && userOrders.length > 0) {
      const orderIds = userOrders.map((o) => o.id);
      const { data: allItems } = await admin
        .from('order_items')
        .select('id, order_id, product_id, product_title_snapshot, product_type_snapshot')
        .in('order_id', orderIds);

      ordersList = userOrders.map((o) => ({
        ...o,
        items: (allItems ?? []).filter((it) => it.order_id === o.id),
      }));
    }
  } else if (orderNumberQuery && emailQuery) {
    const { data: guestOrders } = await admin
      .from('orders')
      .select('*')
      .eq('order_number', orderNumberQuery)
      .eq('customer_email', emailQuery)
      .order('created_at', { ascending: false });

    if (guestOrders && guestOrders.length > 0) {
      const orderIds = guestOrders.map((o) => o.id);
      const { data: allItems } = await admin
        .from('order_items')
        .select('id, order_id, product_id, product_title_snapshot, product_type_snapshot')
        .in('order_id', orderIds);

      ordersList = guestOrders.map((o) => ({
        ...o,
        items: (allItems ?? []).filter((it) => it.order_id === o.id),
      }));
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0F2537]">
      <Navbar storeName={settings.store_name} logoUrl={settings.logo_url} />

      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-10 space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
            Espace bibliothèque &amp; commandes
          </p>
          <h1 className="text-3xl font-extrabold text-[#0F2537]">Mes achats</h1>
          <p className="text-sm text-slate-600">
            Retrouvez vos commandes confirmées et accédez immédiatement à vos e-books, formations et ressources numériques.
          </p>
        </div>

        {!user && (
          <form
            method="GET"
            action="/mes-achats"
            className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4"
          >
            <h2 className="text-base font-extrabold text-[#0F2537]">
              Retrouver une commande sans compte
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-[#0F2537] mb-1">
                  Numéro de commande *
                </label>
                <input
                  type="text"
                  name="commande"
                  required
                  defaultValue={orderNumberQuery}
                  placeholder="Ex. : DM-1765890000000-123"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F2537] focus:border-[#EA580C] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0F2537] mb-1">
                  Adresse e-mail utilisée *
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  defaultValue={emailQuery}
                  placeholder="vous@exemple.com"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F2537] focus:border-[#EA580C] focus:outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#EA580C] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#C2410C]"
            >
              <Search className="h-4 w-4" />
              Accéder à ma commande
            </button>
          </form>
        )}

        {ordersList.length > 0 ? (
          <div className="space-y-4">
            {ordersList.map((order) => {
              const isPaid = order.status === 'paid';
              return (
                <article
                  key={order.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <p className="text-xs font-bold text-slate-500">
                        Commande <span className="text-[#0F2537]">{order.order_number}</span>
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {new Date(order.created_at).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-sm font-extrabold text-[#0F2537]">
                        {formatPrice(order.total_amount, order.currency)}
                      </span>
                      {isPaid ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Payée &amp; livrée
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                          <Clock className="h-3.5 w-3.5" />
                          En attente de confirmation
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3"
                      >
                        <div>
                          <span className="text-[11px] font-bold uppercase text-[#EA580C]">
                            {getProductTypeLabel(
                              item.product_type_snapshot as Parameters<typeof getProductTypeLabel>[0]
                            )}
                          </span>
                          <p className="text-sm font-bold text-[#0F2537]">
                            {item.product_title_snapshot}
                          </p>
                        </div>

                        {isPaid && item.product_id ? (
                          <Link
                            href={`/acces/${order.order_number}?email=${encodeURIComponent(order.customer_email)}`}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2537] px-4 py-2 text-xs font-bold text-white hover:bg-[#EA580C] transition-colors"
                          >
                            <PackageCheck className="h-4 w-4" />
                            Ouvrir / Télécharger
                          </Link>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-600">
              {orderNumberQuery || emailQuery
                ? 'Aucune commande trouvée avec ces informations. Vérifiez votre numéro de commande et votre e-mail.'
                : 'Saisissez votre numéro de commande et votre adresse e-mail ci-dessus pour retrouver vos achats.'}
            </p>
            <Link
              href="/boutique"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2537] px-4 py-2 text-xs font-bold text-white hover:bg-[#EA580C]"
            >
              Explorer la boutique
            </Link>
          </div>
        )}
      </main>

      <Footer settings={settings} />
    </div>
  );
}
