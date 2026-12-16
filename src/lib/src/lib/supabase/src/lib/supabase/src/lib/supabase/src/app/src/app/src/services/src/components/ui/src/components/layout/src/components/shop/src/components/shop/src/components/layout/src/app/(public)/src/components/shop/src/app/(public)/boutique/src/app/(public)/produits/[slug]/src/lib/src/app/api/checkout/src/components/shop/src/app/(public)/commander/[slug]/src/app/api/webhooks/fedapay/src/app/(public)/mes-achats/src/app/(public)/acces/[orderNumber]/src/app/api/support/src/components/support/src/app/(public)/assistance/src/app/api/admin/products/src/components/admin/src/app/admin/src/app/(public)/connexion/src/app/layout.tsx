import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'DOMARKET EBOOKS — Boutique de ressources numériques',
  description:
    'Découvrez et téléchargez instantanément des e-books, formations et ressources numériques via FedaPay.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body className="antialiased bg-white text-[#0F2537]">{children}</body>
    </html>
  );
}
