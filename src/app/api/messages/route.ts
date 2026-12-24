import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const ADMIN_EMAIL = 'olivierdogo05@gmail.com';

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user?.email) {
      return NextResponse.json(
        { error: 'Connectez-vous pour voir vos messages.' },
        { status: 401 }
      );
    }

    const { data: conversations, error } = await supabase
      .from('support_conversations')
      .select(
        'id, subject, status, customer_email, customer_name, last_message_at, support_messages(id, sender_role, sender_email, body, created_at)'
      )
      .order('last_message_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ conversations: conversations ?? [] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Erreur serveur.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { subject, message, customerEmail, customerName, conversationId } =
      body as {
        subject?: string;
        message?: string;
        customerEmail?: string;
        customerName?: string;
        conversationId?: string;
      };

    const cleanMessage = message?.trim();
    if (!cleanMessage) {
      return NextResponse.json(
        { error: 'Veuillez écrire un message.' },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const email = (user?.email || customerEmail || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Veuillez renseigner une adresse e-mail valide.' },
        { status: 400 }
      );
    }

    const isAdmin = user?.email?.toLowerCase() === ADMIN_EMAIL;

    let targetConversationId = conversationId;

    if (!targetConversationId) {
      const { data: created, error: convError } = await supabase
        .from('support_conversations')
        .insert({
          customer_email: email,
          customer_name: (customerName || 'Client').trim(),
          user_id: user?.id ?? null,
          subject: (subject || 'Question sur un e-book').trim(),
          status: 'open',
        })
        .select('id')
        .single();

      if (convError || !created) {
        return NextResponse.json(
          { error: convError?.message || 'Impossible de créer la discussion.' },
          { status: 500 }
        );
      }

      targetConversationId = created.id;
    }

    const { error: msgError } = await supabase.from('support_messages').insert({
      conversation_id: targetConversationId,
      sender_role: isAdmin ? 'admin' : 'customer',
      sender_email: email,
      body: cleanMessage,
    });

    if (msgError) {
      return NextResponse.json({ error: msgError.message }, { status: 500 });
    }

    await supabase
      .from('support_conversations')
      .update({
        status: isAdmin ? 'answered' : 'open',
        last_message_at: new Date().toISOString(),
      })
      .eq('id', targetConversationId);

    return NextResponse.json({ ok: true, conversationId: targetConversationId });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Erreur serveur.' },
      { status: 500 }
    );
  }
}
