'use client';

import { useEffect, useState, FormEvent } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

interface SupportMessage {
  id: string;
  sender_role: 'customer' | 'admin';
  sender_email: string;
  body: string;
  created_at: string;
}

interface SupportConversation {
  id: string;
  subject: string;
  status: string;
  customer_email: string;
  customer_name?: string | null;
  last_message_at: string;
  support_messages?: SupportMessage[];
}

export function ClientMessagesBoard() {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [subject, setSubject] = useState('Question sur un e-book');
  const [message, setMessage] = useState('');
  const [selectedConversationId, setSelectedConversationId] = useState<string>('');
  const [conversations, setConversations] = useState<SupportConversation[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  async function loadConversations() {
    setLoadingList(true);
    try {
      const res = await fetch('/api/messages', { cache: 'no-store' });
      if (!res.ok) {
        setConversations([]);
        return;
      }
      const data = await res.json();
      const list: SupportConversation[] = Array.isArray(data?.conversations)
        ? data.conversations
        : [];
      setConversations(list);
      if (list.length > 0 && !selectedConversationId) {
        setSelectedConversationId(list[0].id);
      }
    } catch {
      setConversations([]);
    } finally {
      setLoadingList(false);
    }
  }

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    supabase.auth.getUser().then(({ data }) => {
      const user = data.user;
      if (user?.email) {
        setIsLoggedIn(true);
        setCustomerEmail(user.email);
        loadConversations();
      } else {
        setIsLoggedIn(false);
        setLoadingList(false);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (!message.trim()) {
      setFeedback({ type: 'error', text: 'Veuillez saisir votre message.' });
      return;
    }

    setSending(true);
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: selectedConversationId || undefined,
          customerName: customerName.trim() || undefined,
          customerEmail: customerEmail.trim() || undefined,
          subject: subject.trim() || 'Question sur un e-book',
          message: message.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: data?.error || 'Impossible d’envoyer le message.',
        });
        return;
      }

      setMessage('');
      if (data?.conversationId) {
        setSelectedConversationId(data.conversationId);
      }
      setFeedback({
        type: 'success',
        text: 'Message envoyé. Nous vous répondrons dès que possible.',
      });

      if (isLoggedIn) {
        await loadConversations();
      }
    } catch {
      setFeedback({
        type: 'error',
        text: 'Erreur réseau lors de l’envoi.',
      });
    } finally {
      setSending(false);
    }
  }

  const activeConversation = conversations.find(
    (c) => c.id === selectedConversationId
  );

  const sortedMessages = [...(activeConversation?.support_messages ?? [])].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Colonne gauche : historique si connecté */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-1">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Mes discussions</h2>
          {isLoggedIn && (
            <button
              type="button"
              onClick={() => {
                setSelectedConversationId('');
                setSubject('Nouvelle question');
              }}
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              + Nouveau
            </button>
          )}
        </div>

        {!isLoggedIn ? (
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            Vous pouvez envoyer un message directement sans compte. Connectez-vous
            avec votre e-mail si vous souhaitez retrouver l&apos;historique de
            vos discussions ici.
          </p>
        ) : loadingList ? (
          <p className="mt-3 text-xs text-slate-500">Chargement...</p>
        ) : conversations.length === 0 ? (
          <p className="mt-3 text-xs text-slate-500">
            Aucune discussion pour le moment.
          </p>
        ) : (
          <div className="mt-3 space-y-2">
            {conversations.map((conv) => {
              const active = conv.id === selectedConversationId;
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => setSelectedConversationId(conv.id)}
                  className={`w-full rounded-xl border p-3 text-left transition ${
                    active
                      ? 'border-indigo-600 bg-indigo-50/70'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <p className="truncate text-xs font-semibold text-slate-900">
                    {conv.subject || 'Question sur un e-book'}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Statut :{' '}
                    {conv.status === 'answered' ? 'Répondu' : 'En attente'}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Colonne droite : fil de discussion + formulaire */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
        {isLoggedIn && activeConversation && (
          <div className="mb-6 max-h-80 space-y-3 overflow-y-auto rounded-xl border border-slate-100 bg-slate-50 p-4">
            {sortedMessages.length === 0 ? (
              <p className="text-xs text-slate-500">
                Aucun message dans cette discussion.
              </p>
            ) : (
              sortedMessages.map((msg) => {
                const isAdminMsg = msg.sender_role === 'admin';
                return (
                  <div
                    key={msg.id}
                    className={`rounded-xl p-3 text-sm ${
                      isAdminMsg
                        ? 'ml-6 bg-indigo-600 text-white'
                        : 'mr-6 border border-slate-200 bg-white text-slate-800'
                    }`}
                  >
                    <p className="text-[11px] font-semibold opacity-80">
                      {isAdminMsg ? 'Domarket Ebooks' : 'Vous'}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap">{msg.body}</p>
                  </div>
                );
              })
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLoggedIn && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Votre nom
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ex. Koffi Mensah"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Votre e-mail *
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="client@exemple.com"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                />
              </div>
            </div>
          )}

          {!selectedConversationId && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Sujet
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Ex. Problème de téléchargement ou question sur un livre"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Votre message *
            </label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Écrivez votre question ici..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
            />
          </div>

          {feedback && (
            <div
              className={`rounded-lg px-4 py-3 text-xs font-medium ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
                  : 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <button
            type="submit"
            disabled={sending}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {sending ? 'Envoi en cours...' : 'Envoyer le message'}
          </button>
        </form>
      </div>
    </div>
  );
}
