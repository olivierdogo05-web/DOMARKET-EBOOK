'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, X, BookOpen } from 'lucide-react';

export interface NavbarProps {
  siteName?: string;
  logoUrl?: string | null;
}

export function Navbar({ siteName = 'DOMARKET EBOOKS' }: NavbarProps) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
          <BookOpen className="h-6 w-6 text-indigo-600" />
          <span>{siteName}</span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-700 md:flex">
          <Link href="/" className="hover:text-indigo-600">
            Accueil
          </Link>
          <Link href="/boutique" className="hover:text-indigo-600">
            Boutique
          </Link>
          <Link href="/mes-achats" className="hover:text-indigo-600">
            Mes achats
          </Link>
          <Link href="/assistance" className="hover:text-indigo-600">
            Assistance
          </Link>
          <Link
            href="/connexion"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
          >
            Connexion
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-md p-2 text-slate-700 hover:bg-slate-100 md:hidden"
          aria-label="Menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium text-slate-700">
            <Link href="/" onClick={() => setOpen(false)} className="py-1 hover:text-indigo-600">
              Accueil
            </Link>
            <Link href="/boutique" onClick={() => setOpen(false)} className="py-1 hover:text-indigo-600">
              Boutique
            </Link>
            <Link href="/mes-achats" onClick={() => setOpen(false)} className="py-1 hover:text-indigo-600">
              Mes achats
            </Link>
            <Link href="/assistance" onClick={() => setOpen(false)} className="py-1 hover:text-indigo-600">
              Assistance
            </Link>
            <Link
              href="/connexion"
              onClick={() => setOpen(false)}
              className="mt-1 rounded-lg bg-indigo-600 px-4 py-2 text-center text-white hover:bg-indigo-700"
            >
              Connexion
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
