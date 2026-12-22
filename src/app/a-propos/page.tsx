import Link from 'next/link';

export const metadata = {
  title: 'À propos | Domarket Ebooks',
  description:
    'Découvrez Domarket Ebooks, notre mission et notre boutique de livres numériques accessibles instantanément.',
};

export default function AProposPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-8">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Domarket Ebooks
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            À propos de notre boutique
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            Domarket Ebooks est une boutique numérique dédiée à la diffusion de
            livres pratiques, inspirants et accessibles en quelques secondes.
            Depuis Lomé, au Togo, nous facilitons l&apos;achat et le
            téléchargement immédiat d&apos;e-books en français grâce au paiement
            sécurisé par Mobile Money et carte bancaire.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-bold text-slate-900">Achat simple</h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Commandez directement sans création de compte obligatoire, avec
              votre adresse e-mail.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-bold text-slate-900">
              Paiement sécurisé
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Transactions traitées via FedaPay (Tmoney, Flooz, MTN, Orange et
              carte bancaire) en XOF.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-bold text-slate-900">Accès rapide</h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Retrouvez vos achats et téléchargez vos fichiers PDF en toute
              sécurité depuis votre espace.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Prêt à découvrir nos e-books ?
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Parcourez notre catalogue ou contactez-nous si vous avez la moindre
            question avant de commander.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/boutique"
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Voir la boutique
            </Link>
            <Link
              href="/contact"
              className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              Nous contacter
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
