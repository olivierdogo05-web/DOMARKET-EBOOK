import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { getSiteSettings } from '@/services/storefront.service';

export const dynamic = 'force-dynamic';

export default async function AssistancePage() {
  const settings = await getSiteSettings();
  const siteName = settings.site_name || 'Domarket ebook';
  const supportEmail =
    typeof settings.support_email === 'string' && settings.support_email
      ? settings.support_email
      : 'olivierdogo05@gmail.com';
  const supportPhone =
    typeof settings.support_phone === 'string' && settings.support_phone
      ? settings.support_phone
      : '+228 91705592';

  const cleanPhoneHref = supportPhone.replace(/[^\d+]/g, '');

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar siteName={siteName} />

      <main className="flex-1">
        {/* En-tête */}
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
              Support &amp; Assistance
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Assistance &amp; Contact
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Besoin d&apos;aide concernant un achat, un téléchargement ou votre
              compte sur {siteName} ? Notre équipe est là pour vous accompagner
              rapidement.
            </p>
          </div>
        </section>

        {/* Cartes Contact & Accès rapides */}
        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Carte Support client */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="inline-flex items-center rounded-lg bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                Contact direct
              </div>
              <h2 className="mt-4 text-xl font-bold text-slate-900">
                Support client
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Notre équipe vous répond pour toute question liée à vos
                commandes, paiements et accès à vos ressources.
              </p>

              <div className="mt-6 space-y-4 border-t border-slate-100 pt-5 text-sm">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-slate-500">Email</span>
                  <a
                    href={`mailto:${supportEmail}`}
                    className="font-semibold text-indigo-600 hover:underline"
                  >
                    {supportEmail}
                  </a>
                </div>

                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-slate-500">Téléphone / WhatsApp</span>
                  <a
                    href={`tel:${cleanPhoneHref}`}
                    className="font-semibold text-slate-900 hover:text-indigo-600"
                  >
                    {supportPhone}
                  </a>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={`mailto:${supportEmail}`}
                  className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                >
                  Envoyer un email
                </a>
                <Link
                  href="/boutique"
                  className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Parcourir la boutique
                </Link>
              </div>
            </div>

            {/* Carte Accès rapides */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="inline-flex items-center rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                Raccourcis utiles
              </div>
              <h2 className="mt-4 text-xl font-bold text-slate-900">
                Accès rapides
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Accédez directement aux sections essentielles de votre espace
                sur {siteName}.
              </p>

              <ul className="mt-6 space-y-3 text-sm">
                <li>
                  <Link
                    href="/mes-achats"
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-medium text-slate-800 transition hover:border-indigo-200 hover:bg-indigo-50/50 hover:text-indigo-700"
                  >
                    <span>Retrouver mes achats</span>
                    <span aria-hidden="true">-&gt;</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/connexion"
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-medium text-slate-800 transition hover:border-indigo-200 hover:bg-indigo-50/50 hover:text-indigo-700"
                  >
                    <span>Me connecter à mon compte</span>
                    <span aria-hidden="true">-&gt;</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/boutique"
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-medium text-slate-800 transition hover:border-indigo-200 hover:bg-indigo-50/50 hover:text-indigo-700"
                  >
                    <span>Parcourir la boutique</span>
                    <span aria-hidden="true">-&gt;</span>
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Questions fréquentes */}
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold text-slate-900">
              Questions fréquentes
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Où retrouver mes e-books après achat ?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Connectez-vous à votre compte puis rendez-vous dans la
                  rubrique Mes achats pour retrouver vos ressources.
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Un souci lors du règlement ?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Si votre paiement a été débité mais que votre accès n&apos;est
                  pas visible, contactez-nous par email ou téléphone avec les
                  détails de votre commande.
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Comment obtenir une réponse rapide ?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Indiquez l&apos;adresse utilisée lors de l&apos;achat et le
                  nom de la ressource concernée lorsque vous contactez le
                  support.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer
        siteName={siteName}
        supportEmail={supportEmail}
        supportPhone={supportPhone}
      />
    </div>
  );
}
