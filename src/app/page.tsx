import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { getSiteSettings } from '@/services/storefront.service';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const settings = await getSiteSettings();
  const siteName = settings.site_name || 'DOMARKET EBOOKS';

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar siteName={siteName} />

      <main className="flex-1">
        {/* Section Hero */}
        <section className="border-b border-slate-200/80 bg-white">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20 lg:px-8">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-semibold tracking-wide text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
                {siteName}
              </span>

              <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                Ressources numériques, e-books et formations pratiques.
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Découvrez nos guides et formations conçus pour développer vos
                compétences et vos projets au quotidien, avec un accès direct à
                vos achats.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/boutique"
                  className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  Explorer la boutique
                </Link>

                <Link
                  href="/mes-achats"
                  className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
                >
                  Mes achats
                </Link>
              </div>
            </div>

            {/* Encart de mise en avant */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 p-6 text-white shadow-lg sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                  Bibliothèque numérique
                </p>
                <h2 className="mt-2 text-2xl font-bold">
                  Des guides concrets, prêts à être appliqués
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  Retrouvez des ressources structurées autour de l&apos;organisation,
                  des ressources humaines, de l&apos;intelligence artificielle et de
                  la productivité.
                </p>

                <ul className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm text-slate-200">
                  <li className="flex items-center gap-2.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span>Formats clairs et faciles à consulter</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span>Paiement sécurisé et suivi simplifié</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span>Accès centralisé dans votre espace Mes achats</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Points forts */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Pourquoi choisir {siteName} ?
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Une expérience simple, rapide et pensée pour aller droit au but.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-sm font-bold text-indigo-700">
                01
              </span>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                Contenu pratique et ciblé
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Des e-books et formations rédigés pour apporter des réponses
                concrètes et applicables immédiatement.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-sm font-bold text-indigo-700">
                02
              </span>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                Achat fluide et sécurisé
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Sélectionnez votre ressource en quelques clics et finalisez votre
                commande en toute confiance.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-sm font-bold text-indigo-700">
                03
              </span>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                Vos ressources toujours à portée
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Retrouvez facilement vos commandes et vos documents depuis la
                rubrique Mes achats ou demandez de l&apos;aide via Assistance.
              </p>
            </div>
          </div>
        </section>

        {/* Comment ça marche */}
        <section className="border-y border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Comment ça marche ?
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  Étape 1
                </p>
                <h3 className="mt-1 text-base font-semibold text-slate-900">
                  Parcourez le catalogue
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  Consultez les e-books et formations disponibles dans la
                  boutique.
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50 p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  Étape 2
                </p>
                <h3 className="mt-1 text-base font-semibold text-slate-900">
                  Validez votre commande
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  Effectuez votre règlement de manière simple et sécurisée.
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50 p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  Étape 3
                </p>
                <h3 className="mt-1 text-base font-semibold text-slate-900">
                  Accédez à vos contenus
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  Consultez vos achats à tout moment ou contactez l&apos;assistance
                  en cas de besoin.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Bandeau d'appel à l'action */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-indigo-600 px-6 py-8 text-white shadow-sm sm:flex-row sm:items-center sm:px-10">
            <div>
              <h2 className="text-xl font-bold sm:text-2xl">
                Prêt à découvrir nos ressources ?
              </h2>
              <p className="mt-1 text-sm text-indigo-100 sm:text-base">
                Explorez la boutique ou accédez directement à l&apos;assistance si
                vous avez une question.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/boutique"
                className="rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
              >
                Aller à la boutique
              </Link>
              <Link
                href="/assistance"
                className="rounded-lg border border-white/40 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Assistance
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
