import Link from 'next/link';

export const metadata = {
  title: 'Contact | Domarket Ebooks',
  description:
    'Contactez Domarket Ebooks par WhatsApp ou e-mail pour toute question sur vos commandes.',
};

const WHATSAPP_NUMBER = '22891705592';
const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  'Bonjour Domarket Ebooks, j’ai une question concernant un e-book.'
)}`;
const EMAIL = 'olivierdogo05@gmail.com';

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-8">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Support & renseignements
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Contactez-nous
          </h1>
          <p className="text-base text-slate-600">
            Une question sur un livre, un paiement FedaPay ou un téléchargement
            ? Écrivez-nous directement, nous vous répondons rapidement.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <a
            href={WHATSAPP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col justify-between rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 transition hover:border-emerald-300 hover:bg-emerald-50"
          >
            <div>
              <h2 className="text-base font-bold text-slate-900">WhatsApp</h2>
              <p className="mt-1 text-sm text-slate-600">
                Discutez directement avec notre équipe pour une réponse rapide.
              </p>
            </div>
            <p className="mt-4 text-sm font-semibold text-emerald-700">
              +228 91 70 55 92 →
            </p>
          </a>

          <a
            href={`mailto:${EMAIL}`}
            className="flex flex-col justify-between rounded-2xl border border-indigo-200 bg-indigo-50/60 p-6 transition hover:border-indigo-300 hover:bg-indigo-50"
          >
            <div>
              <h2 className="text-base font-bold text-slate-900">E-mail</h2>
              <p className="mt-1 text-sm text-slate-600">
                Pour le suivi de commande, l&apos;assistance ou un partenariat.
              </p>
            </div>
            <p className="mt-4 text-sm font-semibold text-indigo-700">
              {EMAIL} →
            </p>
          </a>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-bold text-slate-900">
            Liens utiles & réseaux sociaux
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Suivez les nouveautés de Domarket Ebooks ou consultez vos achats.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/mes-achats"
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              Accéder à Mes achats
            </Link>
            <Link
              href="/boutique"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              Parcourir la boutique
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
