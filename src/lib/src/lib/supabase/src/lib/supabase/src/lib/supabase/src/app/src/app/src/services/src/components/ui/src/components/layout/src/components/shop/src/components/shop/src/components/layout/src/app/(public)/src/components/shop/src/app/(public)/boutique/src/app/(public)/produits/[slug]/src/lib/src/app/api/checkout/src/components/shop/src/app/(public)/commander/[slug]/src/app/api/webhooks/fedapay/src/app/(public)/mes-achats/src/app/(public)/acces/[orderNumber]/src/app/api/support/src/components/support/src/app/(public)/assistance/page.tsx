import { Mail, MessageSquare, Phone } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { SupportChatClient } from '@/components/support/SupportChatClient';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getSiteSettings } from '@/services/storefront.service';

export const dynamic = 'force-dynamic';

interface AssistancePageProps {
  searchParams: Promise<{
    produit?: string;
    titre?: string;
    suivi?: string;
  }>;
}

export default async function AssistancePage({ searchParams }: AssistancePageProps) {
  const query = await searchParams;
  const settings = await getSiteSettings();
  const supabaseServer = await createSupabaseServerClient();
  const admin = createSupabaseAdminClient();

  const {
    data: { user },
  } = await supabaseServer.auth.getUser();

  let defaultName = '';
  const defaultEmail = user?.email ?? '';

  if (user) {
    const { data: profile } = await supabaseServer
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .maybeSingle();
    defaultName = profile?.full_name ?? '';
  }

  const suiviCode = (query.suivi ?? '').trim().toUpperCase();
  let messagesList: Array<{
    id: string;
    sender_role: string;
    sender_name: string;
    body: string;
    created_at: string;
  }> = [];
  let threadSubject: string | null = null;

  if (suiviCode) {
    const { data: thread } = await admin
      .from('support_threads')
      .select('id, subject')
      .eq('thread_code', suiviCode)
      .maybeSingle();

    if (thread) {
      threadSubject = thread.subject;
      const { data: msgs } = await admin
        .from('support_messages')
        .select('id, sender_role, sender_name, body, created_at')
        .eq('thread_id', thread.id)
        .order('created_at', { ascending: true });
      messagesList = msgs ?? [];
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0F2537]">
      <Navbar storeName={settings.store_name} logoUrl={settings.logo_url} />

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-10 space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
            Support &amp; questions avant achat
          </p>
          <h1 className="text-3xl font-extrabold text-[#0F2537]">
            Besoin d’aide ? Discutons ensemble.
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Un doute sur un e-book, une formation ou une commande ? Écrivez-nous directement ici.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 space-y-6">
            <SupportChatClient
              initialProductSlug={query.produit ?? ''}
              initialProductTitle={query.titre ?? ''}
              defaultName={defaultName}
              defaultEmail={defaultEmail}
            />

            {suiviCode && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-[#0F2537]">
                    Discussion {suiviCode}
                  </h2>
                  {threadSubject && (
                    <span className="text-xs font-semibold text-slate-500">
                      {threadSubject}
                    </span>
                  )}
                </div>

                {messagesList.length > 0 ? (
                  <div className="space-y-3">
                    {messagesList.map((m) => {
                      const isStaff = m.sender_role !== 'customer';
                      return (
                        <div
                          key={m.id}
                          className={`rounded-xl p-3.5 text-sm ${
                            isStaff
                              ? 'bg-[#0F2537] text-white ml-4'
                              : 'bg-white border border-slate-200 text-[#0F2537] mr-4'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px] opacity-80 mb-1">
                            <span className="font-bold">
                              {m.sender_name} {isStaff ? '(Équipe)' : ''}
                            </span>
                            <span>
                              {new Date(m.created_at).toLocaleDateString('fr-FR')}
                            </span>
                          </div>
                          <p className="whitespace-pre-line">{m.body}</p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">
                    Aucun message trouvé pour ce code de suivi.
                  </p>
                )}
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-3">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#0F2537]">
                Canaux directs
              </h3>
              {settings.contact_email && (
                <p className="flex items-center gap-2 text-sm text-slate-700">
                  <Mail className="h-4 w-4 text-[#EA580C] shrink-0" />
                  <span>{settings.contact_email}</span>
                </p>
              )}
              {settings.contact_phone && (
                <p className="flex items-center gap-2 text-sm text-slate-700">
                  <Phone className="h-4 w-4 text-[#EA580C] shrink-0" />
                  <span>{settings.contact_phone}</span>
                </p>
              )}
              {settings.whatsapp_number && (
                <a
                  href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <MessageSquare className="h-4 w-4" />
                  Discuter sur WhatsApp
                </a>
              )}
              {!settings.contact_email && !settings.contact_phone && !settings.whatsapp_number && (
                <p className="text-xs text-slate-500">
                  Utilisez le formulaire ci-contre pour envoyer votre demande.
                </p>
              )}
            </div>
          </aside>
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
