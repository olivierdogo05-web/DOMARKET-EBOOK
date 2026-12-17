import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { getSiteSettings } from '@/services/storefront.service';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const settings = await getSiteSettings();
  const siteName = settings.site_name || 'DOMARKET EBOOKS';

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar siteName={siteName} />

      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              {siteName}
            </span>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Ressources numériques, e-books et formations pratiques.
            </h1>
            <p className="mt-4 text-base text-slate-600">
              Découvrez nos guides et formations conçus pour développer vos compétences et vos projets au quotidien.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/boutique"
                className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Explorer la boutique
              </Link>
              <Link
                href="/mes-achats"
                className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Mes achats
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer siteName={siteName} />
    </div>
  );
}
