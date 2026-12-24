import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { getSiteSettings } from '@/services/storefront.service';
import { ClientMessagesBoard } from '@/components/support/ClientMessagesBoard';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Messages & Support | Domarket Ebooks',
  description:
    'Discutez directement avec Domarket Ebooks pour vos questions sur les e-books, paiements ou téléchargements.',
};

const WHATSAPP_URL = `https://wa.me/22891705592?text=${encodeURIComponent(
  'Bonjour Domarket Ebooks, j’ai besoin d’aide concernant ma commande.'
)}`;

export default async function MessagesPage() {
  const settings = await getSiteSettings();
  const siteName = settings.site_name || 'DOMARKET EBOOKS';

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar siteName={siteName} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
              Discussion directe
            </span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
              Écrire à {siteName}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Posez vos questions sur un e-book, un paiement FedaPay ou un
              téléchargement. Vous recevrez la réponse directement ici.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              WhatsApp (+228 91 70 55 92)
            </a>
            <Link
              href="/mes-achats"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Mes achats
            </Link>
          </div>
        </div>

        <section className="mt-8">
          <ClientMessagesBoard />
        </section>
      </main>

      <Footer siteName={siteName} />
    </div>
  );
}
