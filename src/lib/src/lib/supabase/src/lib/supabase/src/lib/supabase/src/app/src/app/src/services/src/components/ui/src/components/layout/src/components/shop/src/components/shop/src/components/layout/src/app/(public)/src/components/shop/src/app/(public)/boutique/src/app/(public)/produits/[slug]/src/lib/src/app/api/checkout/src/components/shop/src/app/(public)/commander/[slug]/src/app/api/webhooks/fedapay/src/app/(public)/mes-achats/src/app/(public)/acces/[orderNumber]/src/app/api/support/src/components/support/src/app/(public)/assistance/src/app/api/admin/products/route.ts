import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export async function POST(request: Request) {
  try {
    const supabaseServer = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabaseServer.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Non authentifié.' }, { status: 401 });
    }

    const { data: profile } = await supabaseServer
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (!profile || !['admin', 'staff'].includes(String(profile.role))) {
      return NextResponse.json({ error: 'Accès refusé.' }, { status: 403 });
    }

    const body = await request.json();
    const title = String(body?.title ?? '').trim();
    const productType = String(body?.product_type ?? 'ebook').trim();
    const price = Number(body?.price ?? 0);
    const currency = String(body?.currency ?? 'XOF').trim() || 'XOF';
    const shortDescription = String(body?.short_description ?? '').trim();
    const description = String(body?.description ?? '').trim() || shortDescription;
    const authorName = String(body?.author_name ?? '').trim() || 'DOMARKET EBOOKS';
    const coverImageUrl = String(body?.cover_image_url ?? '').trim() || null;
    const storagePath = String(body?.storage_path ?? '').trim() || null;
    const externalAccessUrl = String(body?.external_access_url ?? '').trim() || null;
    const isPopular = Boolean(body?.is_popular);
    const isNew = Boolean(body?.is_new ?? true);

    if (!title || Number.isNaN(price) || price < 0) {
      return NextResponse.json(
        { error: 'Le titre et un prix valide sont obligatoires.' },
        { status: 400 }
      );
    }

    const baseSlug = slugify(title) || `produit-${Date.now()}`;
    const uniqueSlug = `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`;

    const admin = createSupabaseAdminClient();
    const { data: created, error } = await admin
      .from('products')
      .insert({
        slug: uniqueSlug,
        title,
        short_description: shortDescription || null,
        description: description || title,
        product_type: productType,
        price: Math.round(price),
        currency,
        author_name: authorName,
        cover_image_url: coverImageUrl,
        storage_path: storagePath,
        external_access_url: externalAccessUrl,
        is_popular: isPopular,
        is_new: isNew,
        is_published: true,
      })
      .select('*')
      .single();

    if (error || !created) {
      return NextResponse.json(
        { error: error?.message || 'Impossible de créer le produit.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erreur serveur.';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
