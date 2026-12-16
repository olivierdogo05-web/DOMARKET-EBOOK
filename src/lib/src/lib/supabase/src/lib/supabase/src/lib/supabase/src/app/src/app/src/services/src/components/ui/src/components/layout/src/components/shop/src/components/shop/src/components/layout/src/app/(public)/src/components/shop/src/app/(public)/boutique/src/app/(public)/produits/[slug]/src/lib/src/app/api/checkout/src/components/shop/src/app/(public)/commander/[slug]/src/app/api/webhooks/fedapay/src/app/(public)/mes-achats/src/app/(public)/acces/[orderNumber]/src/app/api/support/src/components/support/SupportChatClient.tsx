'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';

interface SupportChatClientProps {
  initialProductSlug?: string;
  initialProductTitle?: string;
  defaultName?: string;
  defaultEmail?: string;
}

export function SupportChatClient({
  initialProductSlug = '',
  initialProductTitle = '',
  defaultName = '',
  defaultEmail = '',
}: SupportChatClientProps) {
  const [visitorName, setVisitorName] = useState(defaultName);
  const [visitorEmail, setVisitorEmail] = useState(defaultEmail);
  const [subject, setSubject] = useState(
    initialProductTitle ? `Question à propos de : ${initialProductTitle}` : ''
  );
  const [message, setMessage] = useState('');
  const [threadCode, setThreadCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sentCode, setSentCode] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitorName: visitorName.trim(),
          visitorEmail: visitorEmail.trim(),
          subject: subject.trim(),
          message: message.trim(),
          productSlug: initialProductSlug,
          threadCode: threadCode.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok || !data?.threadCode) {
        setErrorMsg(data?.error || 'Impossible d’envoyer votre message.');
        setLoading(false);
        return;
      }

      setSentCode(data.threadCode);
      setThreadCode(data.threadCode);
      setMessage('');
      setLoading(false);
    } catch {
      setErrorMsg('Erreur réseau. Veuillez réessayer.');
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
    >
      <h2 className="text-xl font-extrabold text-[#0F2537]">
        Besoin d’aide ? Discutons ensemble.
      </h2>
      <p className="text-sm text-slate-600">
        Posez votre question avant d’acheter ou indiquez votre référence de commande. Nous vous répondons rapidement.
      </p>

      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {sentCode && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex items-start gap-2.5">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Message envoyé avec succès !</p>
            <p className="text-xs mt-0.5">
              Votre code de suivi est <strong>{sentCode}</strong>. Conservez-le pour poursuivre la discussion.
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-bold text-[#0F2537] mb-1">
            Votre nom *
          </label>
          <input
            type="text"
            required
            value={visitorName}
            onChange={(e) => setVisitorName(e.target.value)}
            placeholder="Ex. : Ama Mensah"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2537] focus:border-[#EA580C] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#0F2537] mb-1">
            Votre e-mail *
          </label>
          <input
            type="email"
            required
            value={visitorEmail}
            onChange={(e) => setVisitorEmail(e.target.value)}
            placeholder="vous@exemple.com"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2537] focus:border-[#EA580C] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-bold text-[#0F2537] mb-1">
            Sujet
          </label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Ex. : Question sur un e-book"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2537] focus:border-[#EA580C] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#0F2537] mb-1">
            Code de suivi existant (optionnel)
          </label>
          <input
            type="text"
            value={threadCode}
            onChange={(e) => setThreadCode(e.target.value)}
            placeholder="Ex. : SUP-123456-78"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2537] focus:border-[#EA580C] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-[#0F2537] mb-1">
          Votre message *
        </label>
        <textarea
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Expliquez-nous comment nous pouvons vous aider..."
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F2537] focus:border-[#EA580C] focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-xl bg-[#EA580C] px-5 py-3 text-sm font-bold text-white hover:bg-[#C2410C] disabled:opacity-60 transition-colors"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Envoi en cours...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Envoyer le message
          </>
        )}
      </button>
    </form>
  );
}
