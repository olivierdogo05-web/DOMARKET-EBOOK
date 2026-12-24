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

export async function POST(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const adminEmail = (process.env.ADMIN_EMAIL || ADMIN_EMAIL).toLowerCase();
    if (!user?.email || user.email.toLowerCase() !== adminEmail) {
      return NextResponse.json({ error: 'Accès refusé.' }, { status: 403 });
    }

    const adminDb = getServiceClient();
    if (!adminDb) {
      return NextResponse.json(
        { error: 'SUPABASE_SERVICE_ROLE_KEY manquante sur Vercel.' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const title = String(body?.title || '').trim();
    const price = Number(body?.price ?? 0);

    if (!title || Number.isNaN(price) || price < 0) {
      return NextResponse.json(
        { error: 'Titre et prix valide requis.' },
        { status: 400 }
      );
    }

    const slug = `${title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-4)}`;

    const compareRaw =
      body?.compare_at_price === '' || body?.compare_at_price == null
        ? null
        : Number(body.compare_at_price);

    const cover = String(body?.cover_url || '').trim() || null;

    const { data, error } = await adminDb
      .from('products')
      .insert({
        title,
        slug,
        short_description: String(body?.short_description || '').trim() || null,
        price,
        compare_at_price:
          compareRaw && !Number.isNaN(compareRaw) && compareRaw > 0
            ? compareRaw
            : null,
        currency: String(body?.currency || 'XOF').trim() || 'XOF',
        cover_url: cover,
        cover_image_url: cover,
        is_published: body?.is_published !== false,
      })
      .select('id, title, slug, price, compare_at_price, is_published')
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
