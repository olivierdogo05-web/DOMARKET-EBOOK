import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { getAppUrl } from '@/lib/env';

const jakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

const appUrl = getAppUrl();

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: 'DOMARKET EBOOKS',
    template: '%s | DOMARKET EBOOKS',
  },
  description:
    'Apprenez, découvrez et évoluez grâce aux meilleures ressources numériques.',
  openGraph: {
    title: 'DOMARKET EBOOKS',
    description:
      'Apprenez, découvrez et évoluez grâce aux meilleures ressources numériques.',
    url: appUrl,
    siteName: 'DOMARKET EBOOKS',
    locale: 'fr_FR',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={jakartaSans.variable}>
      <body className="min-h-screen bg-white text-[#0F2537] antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
