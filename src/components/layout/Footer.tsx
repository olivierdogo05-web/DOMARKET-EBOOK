import Link from 'next/link';
import { BookOpen } from 'lucide-react';

export interface FooterProps {
  siteName?: string;
  supportEmail?: string | null;
  supportPhone?: string | null;
}

export function Footer({
  siteName = 'DOMARKET EBOOKS',
  supportEmail,
  supportPhone,
}: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-slate-50 text-slate-600">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <BookOpen className="h-5 w-5 text-indigo-600" />
            <span>{siteName}</span>
          </div>
          <p className="mt-2 text-sm text-slate-500">
            Plateforme de ressources numériques, e-books et formations pratiques.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900">Navigation</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/" className="hover:text-indigo-600">
                Accueil
              </Link>
            </li>
            <li>
              <Link href="/boutique" className="hover:text-indigo-600">
                Boutique
              </Link>
            </li>
            <li>
              <Link href="/mes-achats" className="hover:text-indigo-600">
                Mes achats
              </Link>
            </li>
            <li>
              <Link href="/assistance" className="hover:text-indigo-600">
                Assistance
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900">Contact & Support</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {supportEmail && (
              <li>
                <a href={`mailto:${supportEmail}`} className="hover:text-indigo-600">
                  {supportEmail}
                </a>
              </li>
            )}
            {supportPhone && <li>{supportPhone}</li>}
            {!supportEmail && !supportPhone && (
              <li>
                <Link href="/assistance" className="hover:text-indigo-600">
                  Contacter le support
                </Link>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        © {year} {siteName}. Tous droits réservés.
      </div>
    </footer>
  );
}

export default Footer;
