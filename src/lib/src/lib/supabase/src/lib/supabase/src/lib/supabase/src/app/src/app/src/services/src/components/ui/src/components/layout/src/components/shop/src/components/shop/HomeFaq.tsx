'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQ_ITEMS = [
  {
    q: 'Faut-il obligatoirement créer un compte pour acheter ?',
    a: 'Non. Vous pouvez acheter directement en indiquant votre nom et votre adresse e-mail, ou créer un compte pour retrouver votre historique et votre progression sur vos formations.',
  },
  {
    q: 'Comment et quand vais-je recevoir mon produit numérique ?',
    a: 'Dès que le paiement est confirmé via FedaPay, vous accédez immédiatement à vos contenus sur le site et recevez un lien sécurisé par e-mail.',
  },
  {
    q: 'Puis-je poser une question avant de payer ?',
    a: 'Oui. Rendez-vous sur la page Assistance (« Besoin d’aide ? Discutons ensemble. ») ou cliquez sur « Poser une question » depuis la fiche d’un produit.',
  },
  {
    q: 'Les vidéos et audios sont-ils accessibles sur téléphone ?',
    a: 'Oui, l’interface est pensée pour fonctionner de manière fluide sur smartphone, tablette et ordinateur, même avec une connexion modérée.',
  },
];

export function HomeFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.q} className="p-4 sm:p-5">
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 text-left font-bold text-[#0F2537]"
            >
              <span className="text-sm sm:text-base">{item.q}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-[#EA580C] transition-transform ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {isOpen && (
              <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                {item.a}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
