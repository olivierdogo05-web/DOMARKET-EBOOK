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

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar siteName={siteName} />

      <main className="flex-1">
        <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="border-b border-slate-200 pb-6">
            <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              Support
            </span>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Assistance & Contact
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Besoin d&apos;aide concernant un achat, un téléchargement ou votre compte sur {siteName} ?
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6">
              <h2 className="text-base font-semibold text-slate-900">
                Support client
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Notre équipe vous répond pour toute question liée à vos commandes et accès.
              </p>
              <div className="mt-4 space-y-2 text-sm">
                <p>
                  Email :{' '}
                  <a
                    href={`mailto:${supportEmail}`}
                    className="font-medium text-indigo-600 hover:underline"
                  >
                    {supportEmail}
                  </a>
                </p>
                <p>
                  Téléphone / WhatsApp :{' '}
                  <span className="font-medium text-slate-900">{supportPhone}</span>
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="text-base font-semibold text-slate-900">
                Accès rapides
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm">
                <li>
                  <Link href="/mes-achats" className="font-medium text-indigo-600 hover:underline">
                    → Retrouver mes achats
                  </Link>
                </li>
                <li>
                  <Link href="/connexion" className="font-medium text-indigo-600 hover:underline">
                    → Me connecter à mon compte
                  </Link>
                </li>
                <li>
                  <Link href="/boutique" className="font-medium text-indigo-600 hover:underline">
                    → Parcourir la boutique
                  </Link>
                </li>
              </ul>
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
