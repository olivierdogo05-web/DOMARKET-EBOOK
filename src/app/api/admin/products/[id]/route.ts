import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const ADMIN_EMAIL = 'olivierdogo05@gmail.com';

function getServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function checkAdmin() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const adminEmail = (process.env.ADMIN_EMAIL || ADMIN_EMAIL).toLowerCase();
  if (!user?.email || user.email.toLowerCase() !== adminEmail) {
    return null;
  }
  return user;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await checkAdmin();
    if (!admin) {
      return NextResponse.json({ error: 'Accès refusé.' }, { status: 403 });
    }

    const adminDb = getServiceClient();
    if (!adminDb) {
      return NextResponse.json(
        { error: 'SUPABASE_SERVICE_ROLE_KEY manquante sur Vercel.' },
        { status: 500 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();

    const updates: Record<string, unknown> = {};

    if (body?.price !== undefined) {
      const price = Number(body.price);
      if (Number.isNaN(price) || price < 0) {
        return NextResponse.json({ error: 'Prix invalide.' }, { status: 400 });
      }
      updates.price = price;
    }

    if (body?.compare_at_price !== undefined) {
      if (body.compare_at_price === null || body.compare_at_price === '') {
        updates.compare_at_price = null;
      } else {
        const comparePrice = Number(body.compare_at_price);
        if (Number.isNaN(comparePrice) || comparePrice < 0) {
          return NextResponse.json(
            { error: 'Prix promo / barré invalide.' },
            { status: 400 }
          );
        }
        updates.compare_at_price = comparePrice > 0 ? comparePrice : null;
      }
    }

    if (typeof body?.is_published === 'boolean') {
      updates.is_published = body.is_published;
    }

    const { data, error } = await adminDb
      .from('products')
      .update(updates)
      .eq('id', id)
      .select('id, title, price, compare_at_price, is_published')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, product: data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Erreur serveur.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await checkAdmin();
    if (!admin) {
      return NextResponse.json({ error: 'Accès refusé.' }, { status: 403 });
    }

    const adminDb = getServiceClient();
    if (!adminDb) {
      return NextResponse.json(
        { error: 'SUPABASE_SERVICE_ROLE_KEY manquante sur Vercel.' },
        { status: 500 }
      );
    }

    const { id } = await context.params;

    await adminDb.from('product_files').delete().eq('product_id', id);

    const { error } = await adminDb.from('products').delete().eq('id', id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Erreur serveur.' },
      { status: 500 }
    );
  }
}
