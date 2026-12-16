import Link from 'next/link';
import type { SiteSettings } from '@/types/database';
import { BrandLogo } from '@/components/ui/BrandLogo';

interface FooterProps {
  settings: SiteSettings;
}

export function Footer({ settings }: FooterProps) {
  const socials = [
    { label: 'TikTok', url: settings.social_links?.tiktok },
    { label: 'YouTube', url: settings.social_links?.youtube },
    { label: 'Facebook', url: settings.social_links?.facebook },
    { label: 'Instagram', url: settings.social_links?.instagram },
    { label: 'WhatsApp', url: settings.social_links?.whatsapp },
  ].filter((item) => Boolean(item.url && item.url.trim().length > 0));

  return (
    <footer className="mt-16 bg-[#0F2537] text-slate-200">
      <div className="mx-auto max-w-6xl px-4 py-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <div className="inline-block rounded-xl bg-white px-3 py-2">
            <BrandLogo storeName={settings.store_name} logoUrl={settings.logo_url} />
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            {settings.slogan}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-3">
            Navigation
          </h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/boutique" className="hover:text-[#EA580C]">Boutique</Link></li>
            <li><Link href="/mes-achats" className="hover:text-[#EA580C]">Mes achats</Link></li>
            <li><Link href="/assistance" className="hover:text-[#EA580C]">Assistance</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-3">
            Contact
          </h3>
          <ul className="space-y-2 text-sm text-slate-300">
            {settings.contact_email && <li>{settings.contact_email}</li>}
            {settings.contact_phone && <li>{settings.contact_phone}</li>}
            {settings.address_text && <li>{settings.address_text}</li>}
            {!settings.contact_email && !settings.contact_phone && !settings.address_text && (
              <li className="text-slate-400">Coordonnées configurables dans l’administration.</li>
            )}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-3">
            Réseaux sociaux
          </h3>
          {socials.length > 0 ? (
            <ul className="space-y-2 text-sm">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.url!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#EA580C]"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-400">
              Liens sociaux configurables dans l’administration.
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-slate-800 py-5 px-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} {settings.store_name}. Tous droits réservés.
      </div>
    </footer>
  );
}
