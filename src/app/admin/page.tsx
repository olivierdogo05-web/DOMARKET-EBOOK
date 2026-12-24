import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { AdminProductForm } from '@/components/admin/AdminProductForm';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatPrice, getSiteSettings } from '@/services/storefront.service';

export const dynamic = 'force-dynamic';

interface AdminOrder {
  id: string;
  customer_email?: string | null;
  product_title?: string | null;
  amount?: number | string | null;
  status?: string | null;
  created_at?: string | null;
}

interface AdminProduct {
  id: string;
  title?: string | null;
  slug?: string | null;
  price?: number | string | null;
  compare_at_price?: number | string | null;
  is_published?: boolean | null;
  cover_url?: string | null;
}

interface SupportConversation {
  id: string;
  customer_email: string;
  customer_name?: string | null;
  subject?: string | null;
  status?: string | null;
  last_message_at?: string | null;
}

export default async function AdminDashboardPage() {
  const settings = await getSiteSettings();
  const siteName = settings.site_name || 'DOMARKET EBOOKS';
  const currency = settings.currency || 'FCFA';

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/connexion');
  }

  const adminEmail = (process.env.ADMIN_EMAIL || 'olivierdogo05@gmail.com').toLowerCase();
  const isAdmin = (user.email || '').toLowerCase() === adminEmail;

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
        <Navbar siteName={siteName} />
        <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
          <div className="w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <h1 className="text-xl font-bold text-slate-900">Accès réservé</h1>
            <p className="mt-2 text-sm text-slate-600">
              Ce tableau de bord est réservé à l&apos;administration de {siteName}.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/mes-achats"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Mes achats
              </Link>
              <Link
                href="/boutique"
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Boutique
              </Link>
            </div>
          </div>
        </main>
        <Footer siteName={siteName} />
      </div>
    );
  }

  let orders: AdminOrder[] = [];
  let products: AdminProduct[] = [];
  let conversations: SupportConversation[] = [];

  try {
    const [ordersRes, productsRes, convRes] = await Promise.all([
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase
        .from('products')
        .select('id, title, slug, price, compare_at_price, is_published, cover_url')
        .order('created_at', { ascending: false }),
      supabase
        .from('support_conversations')
        .select('id, customer_email, customer_name, subject, status, last_message_at')
        .order('last_message_at', { ascending: false }),
    ]);

    if (Array.isArray(ordersRes.data)) {
      orders = ordersRes.data as AdminOrder[];
    }
    if (Array.isArray(productsRes.data)) {
      products = productsRes.data as AdminProduct[];
    }
    if (Array.isArray(convRes.data)) {
      conversations = convRes.data as SupportConversation[];
    }
  } catch {
    orders = [];
    products = [];
    conversations = [];
  }

  const totalOrders = orders.length;
  const confirmedOrders = orders.filter((o) => {
    const s = (o.status || '').toLowerCase();
    return s === 'paid' || s === 'completed' || s === 'confirmé' || s === 'confirme';
  });

  const totalRevenue = confirmedOrders.reduce((sum, item) => {
    const val = typeof item.amount === 'number' ? item.amount : Number(item.amount ?? 0) || 0;
    return sum + val;
  }, 0);

  const publishedProducts = products.filter((p) => p.is_published !== false).length;
  const openMessages = conversations.filter((c) => (c.status || '').toLowerCase() === 'open').length;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar siteName={siteName} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
              Administration
            </span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
              Tableau de bord {siteName}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Connecté en tant que {user.email}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/boutique"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Voir la boutique
            </Link>
          </div>
        </div>

        {/* Statistiques */}
        <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Commandes totales</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{totalOrders}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Achats confirmés</p>
            <p className="mt-2 text-2xl font-bold text-emerald-600">
              {confirmedOrders.length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Chiffre d&apos;affaires</p>
            <p className="mt-2 text-2xl font-bold text-indigo-600">
              {formatPrice(totalRevenue, currency)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Produits publiés</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {publishedProducts} / {products.length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Messages ouverts</p>
            <p className="mt-2 text-2xl font-bold text-amber-600">{openMessages}</p>
          </div>
        </section>

        {/* Formulaire ajout / promo */}
        <section className="mt-10">
          <AdminProductForm />
        </section>

        {/* Catalogue des e-books */}
        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <h2 className="text-lg font-bold text-slate-900">Catalogue des e-books</h2>
            <span className="text-xs font-medium text-slate-500">
              {products.length} livre(s) enregistré(s)
            </span>
          </div>

          {products.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              Aucun e-book enregistré pour le moment.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead>
                  <tr className="text-xs uppercase text-slate-500">
                    <th className="py-3 pr-4">Titre</th>
                    <th className="py-3 pr-4">Prix</th>
                    <th className="py-3 pr-4">Prix barré (promo)</th>
                    <th className="py-3 pr-4">Statut</th>
                    <th className="py-3 text-right">Lien</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((product) => {
                    const price = Number(product.price ?? 0) || 0;
                    const comparePrice = Number(product.compare_at_price ?? 0) || 0;
                    const published = product.is_published !== false;
                    return (
                      <tr key={product.id}>
                        <td className="py-3 pr-4 font-medium text-slate-900">
                          {product.title || 'Sans titre'}
                        </td>
                        <td className="py-3 pr-4 font-semibold text-indigo-600">
                          {formatPrice(price, currency)}
                        </td>
                        <td className="py-3 pr-4 text-slate-500 line-through">
                          {comparePrice > 0 ? formatPrice(comparePrice, currency) : '—'}
                        </td>
                        <td className="py-3 pr-4">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              published
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {published ? 'Publié' : 'Brouillon'}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          {product.slug ? (
                            <Link
                              href={`/boutique/${product.slug}`}
                              className="text-xs font-semibold text-indigo-600 hover:underline"
                            >
                              Voir →
                            </Link>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Messages clients */}
        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <h2 className="text-lg font-bold text-slate-900">Messages clients</h2>
            <span className="text-xs font-medium text-slate-500">
              {conversations.length} conversation(s)
            </span>
          </div>

          {conversations.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              Aucun message client reçu pour le moment.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead>
                  <tr className="text-xs uppercase text-slate-500">
                    <th className="py-3 pr-4">Client</th>
                    <th className="py-3 pr-4">E-mail</th>
                    <th className="py-3 pr-4">Sujet</th>
                    <th className="py-3 text-right">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {conversations.map((conv) => (
                    <tr key={conv.id}>
                      <td className="py-3 pr-4 font-medium text-slate-900">
                        {conv.customer_name || 'Client'}
                      </td>
                      <td className="py-3 pr-4 text-slate-600">{conv.customer_email}</td>
                      <td className="py-3 pr-4 text-slate-700">
                        {conv.subject || 'Question sur un e-book'}
                      </td>
                      <td className="py-3 text-right">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            conv.status === 'open'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {conv.status === 'open'
                            ? 'Ouvert'
                            : conv.status === 'answered'
                              ? 'Répondu'
                              : 'Fermé'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Commandes récentes */}
        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Commandes récentes</h2>

          {orders.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              Aucune commande enregistrée pour le moment.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead>
                  <tr className="text-xs uppercase text-slate-500">
                    <th className="py-3 pr-4">Réf.</th>
                    <th className="py-3 pr-4">Ressource</th>
                    <th className="py-3 pr-4">Client</th>
                    <th className="py-3 pr-4">Statut</th>
                    <th className="py-3 text-right">Montant</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((order) => {
                    const amount =
                      typeof order.amount === 'number'
                        ? order.amount
                        : Number(order.amount ?? 0) || 0;
                    return (
                      <tr key={order.id}>
                        <td className="py-3 pr-4 font-mono text-xs text-slate-500">
                          {order.id.slice(0, 8)}
                        </td>
                        <td className="py-3 pr-4 font-medium text-slate-900">
                          {order.product_title || 'E-book'}
                        </td>
                        <td className="py-3 pr-4 text-slate-600">
                          {order.customer_email || '—'}
                        </td>
                        <td className="py-3 pr-4">
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                            {order.status || 'En attente'}
                          </span>
                        </td>
                        <td className="py-3 text-right font-semibold text-indigo-600">
                          {formatPrice(amount, currency)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <Footer siteName={siteName} />
    </div>
  );
}
