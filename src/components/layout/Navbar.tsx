'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Menu, X, BookOpen } from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

const ADMIN_EMAIL = 'olivierdogo05@gmail.com';

export interface NavbarProps {
  siteName?: string;
  logoUrl?: string | null;
}

export function Navbar({ siteName = 'DOMARKET EBOOKS' }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const supabase = createSupabaseBrowserClient();

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const session = data.session;
      setIsAuthenticated(Boolean(session?.user));
      setUserEmail(session?.user?.email ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setIsAuthenticated(Boolean(session?.user));
      setUserEmail(session?.user?.email ?? null);
      router.refresh();
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router]);

  const isAdmin = (userEmail || '').toLowerCase() === ADMIN_EMAIL;

  async function handleSignOut() {
    setSigningOut(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      setIsAuthenticated(false);
      setUserEmail(null);
      setOpen(false);
      router.refresh();
      router.push('/');
    } finally {
      setSigningOut(false);
    }
  }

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
          <Link href="/a-propos" className="hover:text-indigo-600">
            À propos
          </Link>
          <Link href="/contact" className="hover:text-indigo-600">
            Contact
          </Link>
          <Link href="/mes-achats" className="hover:text-indigo-600">
            Mes achats
          </Link>
          <Link href="/assistance" className="hover:text-indigo-600">
            Assistance
          </Link>
          <Link href="/messages" className="hover:text-indigo-600">
            Messages
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              {isAdmin && (
                <Link
                  href="/admin"
                  className="rounded-lg bg-slate-900 px-3.5 py-2 text-white hover:bg-slate-800"
                >
                  Admin
                </Link>
              )}
              <Link
                href="/mes-achats"
                title={userEmail || 'Mon compte'}
                className="rounded-lg bg-indigo-50 px-3.5 py-2 text-indigo-700 ring-1 ring-inset ring-indigo-600/20 hover:bg-indigo-100"
              >
                Mon compte
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                {signingOut ? 'Déconnexion...' : 'Déconnexion'}
              </button>
            </div>
          ) : (
            <Link
              href="/connexion"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
            >
              Connexion
            </Link>
          )}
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
            <Link href="/a-propos" onClick={() => setOpen(false)} className="py-1 hover:text-indigo-600">
              À propos
            </Link>
            <Link href="/contact" onClick={() => setOpen(false)} className="py-1 hover:text-indigo-600">
              Contact
            </Link>
            <Link href="/mes-achats" onClick={() => setOpen(false)} className="py-1 hover:text-indigo-600">
              Mes achats
            </Link>
            <Link href="/assistance" onClick={() => setOpen(false)} className="py-1 hover:text-indigo-600">
              Assistance
            </Link>
            <Link href="/messages" onClick={() => setOpen(false)} className="py-1 hover:text-indigo-600">
              Messages
            </Link>

            {isAuthenticated ? (
              <>
                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setOpen(false)}
                    className="mt-1 rounded-lg bg-slate-900 px-4 py-2 text-center text-white hover:bg-slate-800"
                  >
                    Admin
                  </Link>
                )}
                <Link
                  href="/mes-achats"
                  onClick={() => setOpen(false)}
                  className="mt-1 rounded-lg bg-indigo-50 px-4 py-2 text-center text-indigo-700 ring-1 ring-inset ring-indigo-600/20"
                >
                  Mon compte
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-center text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  {signingOut ? 'Déconnexion...' : 'Déconnexion'}
                </button>
              </>
            ) : (
              <Link
                href="/connexion"
                onClick={() => setOpen(false)}
                className="mt-1 rounded-lg bg-indigo-600 px-4 py-2 text-center text-white hover:bg-indigo-700"
              >
                Connexion
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
