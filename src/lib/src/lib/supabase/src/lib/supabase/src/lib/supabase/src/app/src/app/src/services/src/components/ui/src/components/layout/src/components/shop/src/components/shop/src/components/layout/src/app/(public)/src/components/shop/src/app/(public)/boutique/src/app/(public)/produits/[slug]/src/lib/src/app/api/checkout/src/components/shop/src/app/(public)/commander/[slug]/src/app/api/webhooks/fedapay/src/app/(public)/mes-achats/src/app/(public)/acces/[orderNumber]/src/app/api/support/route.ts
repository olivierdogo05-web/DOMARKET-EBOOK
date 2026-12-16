import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const visitorName = String(body?.visitorName ?? '').trim();
    const visitorEmail = String(body?.visitorEmail ?? '').trim().toLowerCase();
    const subject = String(body?.subject ?? '').trim();
    const message = String(body?.message ?? '').trim();
    const productSlug = String(body?.productSlug ?? '').trim() || null;
    const threadCodeInput = String(body?.threadCode ?? '').trim().toUpperCase();

    if (!visitorName || !visitorEmail || !visitorEmail.includes('@') || !message) {
      return NextResponse.json(
        { error: 'Veuillez renseigner votre nom, une adresse e-mail valide et votre message.' },
        { status: 400 }
      );
    }

    const supabaseServer = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabaseServer.auth.getUser();

    const admin = createSupabaseAdminClient();

    let productId: string | null = null;
    if (productSlug) {
      const { data: prod } = await admin
        .from('products')
        .select('id')
        .eq('slug', productSlug)
        .maybeSingle();
      productId = prod?.id ?? null;
    }

    let threadId: string | null = null;
    let threadCode = threadCodeInput;

    if (threadCodeInput) {
      const { data: existingThread } = await admin
        .from('support_threads')
        .select('id, thread_code')
        .eq('thread_code', threadCodeInput)
        .maybeSingle();

      if (existingThread) {
        threadId = existingThread.id;
        threadCode = existingThread.thread_code;
      }
    }

    if (!threadId) {
      threadCode = `SUP-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 89)}`;
      const { data: createdThread, error: threadError } = await admin
        .from('support_threads')
        .insert({
          thread_code: threadCode,
          customer_id: user?.id ?? null,
          visitor_name: visitorName,
          visitor_email: visitorEmail,
          subject: subject || 'Question sur la boutique',
          product_id: productId,
          status: 'open',
        })
        .select('id, thread_code')
        .single();

      if (threadError || !createdThread) {
        return NextResponse.json(
          { error: 'Impossible d’enregistrer votre demande pour le moment.' },
          { status: 500 }
        );
      }

      threadId = createdThread.id;
      threadCode = createdThread.thread_code;
    }

    const { error: msgError } = await admin.from('support_messages').insert({
      thread_id: threadId,
      sender_role: 'customer',
      sender_name: visitorName,
      body: message,
    });

    if (msgError) {
      return NextResponse.json(
        { error: 'Impossible d’envoyer votre message.' },
        { status: 500 }
      );
    }

    await admin
      .from('support_threads')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', threadId);

    return NextResponse.json({
      ok: true,
      threadCode,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erreur serveur.';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
