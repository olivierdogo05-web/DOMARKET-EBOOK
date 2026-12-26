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

    const coverUrl = String(body?.cover_url || '').trim() || null;
    const shortDescription = String(body?.short_description || '').trim();
    const description =
      String(body?.description || '').trim() || shortDescription || title;

    const { data: product, error } = await adminDb
      .from('products')
      .insert({
        title,
        slug,
        product_type: 'ebook',
        short_description: shortDescription || null,
        description,
        price,
        compare_at_price:
          compareRaw && !Number.isNaN(compareRaw) && compareRaw > 0
            ? compareRaw
            : null,
        currency: String(body?.currency || 'XOF').trim() || 'XOF',
        cover_url: coverUrl,
        cover_image_url: coverUrl,
        is_published: body?.is_published !== false,
      })
      .select('id, title, slug, price, compare_at_price, is_published')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    const filePath = String(body?.file_path || '').trim();
    if (product?.id && filePath) {
      const fileBucket =
        String(body?.file_bucket || 'digital-files').trim() || 'digital-files';
      const fileFormat =
        String(body?.file_format || 'pdf').trim().toLowerCase() || 'pdf';
      const fileName = String(
        body?.file_name || `${title}.${fileFormat}`
      ).trim();
      const fileSize =
        body?.file_size == null ? null : Number(body.file_size) || null;

      const { error: fileError } = await adminDb.from('product_files').insert({
        product_id: product.id,
        title: fileName,
        file_format: fileFormat,
        storage_bucket: fileBucket,
        storage_path: filePath,
        file_size_bytes: fileSize,
      });

      if (fileError) {
        return NextResponse.json(
          { error: `Produit créé, mais erreur fichier : ${fileError.message}` },
          { status: 400 }
        );
      }
    }

    return NextResponse.json({ ok: true, product });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Erreur serveur.' },
      { status: 500 }
    );
  }
}
