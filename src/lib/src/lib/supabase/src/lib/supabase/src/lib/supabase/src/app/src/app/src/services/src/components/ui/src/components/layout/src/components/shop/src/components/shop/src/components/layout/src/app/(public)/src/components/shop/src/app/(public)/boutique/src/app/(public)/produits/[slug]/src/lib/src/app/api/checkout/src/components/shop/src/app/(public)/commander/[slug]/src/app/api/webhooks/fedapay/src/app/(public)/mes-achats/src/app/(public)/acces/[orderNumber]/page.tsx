import Link from 'next/link';
import { ArrowLeft, Download, ExternalLink, FileText, Lock, PlayCircle } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getProductTypeLabel, getSiteSettings } from '@/services/storefront.service';

export const dynamic = 'force-dynamic';

interface AccesPageProps {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ email?: string }>;
}

export default async function AccesCommandePage({ params, searchParams }: AccesPageProps) {
  const { orderNumber } = await params;
  const query = await searchParams;
  const settings = await getSiteSettings();
  const supabaseServer = await createSupabaseServerClient();
  const admin = createSupabaseAdminClient();

  const {
    data: { user },
  } = await supabaseServer.auth.getUser();

  const cleanOrderNumber = orderNumber.trim().toUpperCase();
  const emailParam = (query.email ?? user?.email ?? '').trim().toLowerCase();

  const { data: order } = await admin
    .from('orders')
    .select('*')
    .eq('order_number', cleanOrderNumber)
    .maybeSingle();

  const isAuthorized = Boolean(
    order &&
      ((user && (order.customer_id === user.id || order.customer_email?.toLowerCase() === (user.email ?? '').toLowerCase())) ||
        (emailParam && order.customer_email?.toLowerCase() === emailParam))
  );

  const isPaid = Boolean(order && order.status === 'paid');

  const deliveredItems: Array<{
    id: string;
    title: string;
    type: string;
    signedDownloadUrl: string | null;
    externalUrl: string | null;
    modules: Array<{
      id: string;
      title: string;
      lessons: Array<{
        id: string;
        title: string;
        lesson_type: string;
        content_url: string | null;
        body_text: string | null;
        duration_seconds: number | null;
      }>;
    }>;
  }> = [];

  if (order && isAuthorized && isPaid) {
    const { data: orderItems } = await admin
      .from('order_items')
      .select('*')
      .eq('order_id', order.id);

    for (const item of orderItems ?? []) {
      let signedDownloadUrl: string | null = null;
      let externalUrl: string | null = null;
      const structuredModules: Array<{
        id: string;
        title: string;
        lessons: Array<{
          id: string;
          title: string;
          lesson_type: string;
          content_url: string | null;
          body_text: string | null;
          duration_seconds: number | null;
        }>;
      }> = [];

      if (item.product_id) {
        const { data: product } = await admin
          .from('products')
          .select('id, storage_path, external_access_url')
          .eq('id', item.product_id)
          .maybeSingle();

        if (product?.storage_path) {
          const { data: signed } = await admin.storage
            .from('digital-files')
            .createSignedUrl(product.storage_path, 3600);
          signedDownloadUrl = signed?.signedUrl ?? null;
        }

        if (product?.external_access_url) {
          externalUrl = product.external_access_url;
        }

        const { data: mods } = await admin
          .from('course_modules')
          .select('*')
          .eq('course_id', item.product_id)
          .order('sort_order', { ascending: true });

        if (mods && mods.length > 0) {
          const modIds = mods.map((m) => m.id);
          const { data: less } = await admin
            .from('lessons')
            .select('*')
            .in('module_id', modIds)
            .order('sort_order', { ascending: true });

          for (const m of mods) {
            structuredModules.push({
              id: m.id,
              title: m.title,
              lessons: (less ?? []).filter((l) => l.module_id === m.id),
            });
          }
        }
      }

      deliveredItems.push({
        id: item.id,
        title: item.product_title_snapshot,
        type: item.product_type_snapshot,
        signedDownloadUrl,
        externalUrl,
        modules: structuredModules,
      });
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0F2537]">
      <Navbar storeName={settings.store_name} logoUrl={settings.logo_url} />

      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-10 space-y-6">
        <Link
          href="/mes-achats"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-[#EA580C]"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour à Mes achats
        </Link>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
            Livraison numérique sécurisée
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F2537] mt-1">
            Commande {cleanOrderNumber}
          </h1>
        </div>

        {!order ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-700">
            Aucune commande trouvée avec la référence <strong>{cleanOrderNumber}</strong>.
          </div>
        ) : !isAuthorized ? (
          <form
            method="GET"
            action={`/acces/${cleanOrderNumber}`}
            className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F2537]">
              <Lock className="h-4 w-4 text-[#EA580C]" />
              Confirmez votre e-mail pour débloquer l’accès
            </div>
            <input
              type="email"
              name="email"
              required
              placeholder="Saisissez l’adresse e-mail de la commande"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F2537] focus:border-[#EA580C] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#EA580C] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#C2410C]"
            >
              Vérifier et ouvrir
            </button>
          </form>
        ) : !isPaid ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 space-y-2">
            <p className="text-sm font-bold text-amber-900">
              Paiement en cours de confirmation
            </p>
            <p className="text-sm text-amber-800">
              Si vous venez de régler sur FedaPay, actualisez cette page dans quelques instants.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {deliveredItems.map((item) => (
              <section
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <span className="rounded bg-orange-50 px-2.5 py-1 text-xs font-bold text-[#EA580C]">
                      {getProductTypeLabel(
                        item.type as Parameters<typeof getProductTypeLabel>[0]
                      )}
                    </span>
                    <h2 className="mt-1.5 text-xl font-extrabold text-[#0F2537]">
                      {item.title}
                    </h2>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {item.signedDownloadUrl && (
                      <a
                        href={item.signedDownloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#EA580C] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#C2410C]"
                      >
                        <Download className="h-4 w-4" />
                        Télécharger le fichier (lien 1h)
                      </a>
                    )}
                    {item.externalUrl && (
                      <a
                        href={item.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2537] px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
                      >
                        <ExternalLink className="h-4 w-4" />
                        Ouvrir l’accès externe
                      </a>
                    )}
                  </div>
                </div>

                {item.modules.length > 0 && (
                  <div className="space-y-4">
                    {item.modules.map((mod, idx) => (
                      <div key={mod.id} className="rounded-xl bg-slate-50 p-4 space-y-2.5">
                        <h3 className="text-sm font-extrabold text-[#0F2537]">
                          Module {idx + 1} : {mod.title}
                        </h3>
                        <div className="space-y-2">
                          {mod.lessons.map((les) => (
                            <div
                              key={les.id}
                              className="rounded-lg border border-slate-200 bg-white p-3 space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-2 text-sm font-bold text-[#0F2537]">
                                  {les.lesson_type === 'video' || les.lesson_type === 'audio' ? (
                                    <PlayCircle className="h-4 w-4 text-[#EA580C]" />
                                  ) : (
                                    <FileText className="h-4 w-4 text-[#EA580C]" />
                                  )}
                                  {les.title}
                                </span>
                                {les.content_url && (
                                  <a
                                    href={les.content_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs font-bold text-[#EA580C] hover:underline"
                                  >
                                    Ouvrir le média →
                                  </a>
                                )}
                              </div>
                              {les.body_text && (
                                <p className="text-xs text-slate-600 whitespace-pre-line">
                                  {les.body_text}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {!item.signedDownloadUrl && !item.externalUrl && item.modules.length === 0 && (
                  <p className="text-sm text-slate-600">
                    Votre commande est confirmée. Si un fichier est en cours de préparation, contactez l’assistance avec votre numéro de commande.
                  </p>
                )}
              </section>
            ))}
          </div>
        )}
      </main>

      <Footer settings={settings} />
    </div>
  );
}
