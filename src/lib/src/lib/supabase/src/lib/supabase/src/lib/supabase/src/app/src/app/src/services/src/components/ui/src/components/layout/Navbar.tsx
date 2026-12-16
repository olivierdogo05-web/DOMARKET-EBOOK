'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Menu, Search, ShoppingBag, MessageCircle, PackageCheck, X } from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';

interface NavbarProps {
  storeName?: string;
  logoUrl?: string | null;
}

export function Navbar({ storeName = 'DOMARKET EBOOKS', logoUrl }: NavbarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setDrawerOpen(false);
    if (trimmed) {
      router.push(`/boutique?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/boutique');
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <BrandLogo storeName={storeName} logoUrl={logoUrl} />

        <form
          onSubmit={handleSearch}
          className="hidden md:flex flex-1 max-w-sm items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 focus-within:border-[#EA580C] focus-within:bg-white transition-colors"
        >
          <Search className="h-4 w-4 text-slate-400 mr-2 shrink-0" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher un produit..."
            aria-label="Rechercher un produit"
            className="w-full bg-transparent text-sm text-[#0F2537] placeholder:text-slate-400 focus:outline-none"
          />
        </form>

        <nav className="hidden lg:flex items-center gap-2" aria-label="Navigation principale">
          <Link
            href="/boutique"
            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold text-[#0F2537] hover:bg-orange-50 hover:text-[#EA580C] transition-colors"
          >
            <ShoppingBag className="h-4 w-4" />
            Boutique
          </Link>
          <Link
            href="/mes-achats"
            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold text-[#0F2537] hover:bg-orange-50 hover:text-[#EA580C] transition-colors"
          >
            <PackageCheck className="h-4 w-4" />
            Mes achats
          </Link>
          <Link
            href="/assistance"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#EA580C] px-4 py-2 text-sm font-bold text-white hover:bg-[#C2410C] transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            Assistance
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setDrawerOpen((prev) => !prev)}
          aria-label={drawerOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={drawerOpen}
          className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-[#0F2537] hover:bg-slate-50"
        >
          {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {drawerOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
          <form
            onSubmit={handleSearch}
            className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
          >
            <Search className="h-4 w-4 text-slate-400 mr-2 shrink-0" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un e-book, formation..."
              className="w-full bg-transparent text-sm text-[#0F2537] placeholder:text-slate-400 focus:outline-none"
            />
          </form>

          <div className="flex flex-col gap-1.5">
            <Link
              href="/boutique"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#0F2537] hover:bg-orange-50 hover:text-[#EA580C]"
            >
              <ShoppingBag className="h-4 w-4" />
              Boutique
            </Link>
            <Link
              href="/mes-achats"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#0F2537] hover:bg-orange-50 hover:text-[#EA580C]"
            >
              <PackageCheck className="h-4 w-4" />
              Mes achats
            </Link>
            <Link
              href="/assistance"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#C2410C]"
            >
              <MessageCircle className="h-4 w-4" />
              Assistance
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
