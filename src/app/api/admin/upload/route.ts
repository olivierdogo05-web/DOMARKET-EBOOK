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

function sanitizeFilename(name: string) {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/(^-|-$)/g, '');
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

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const type = String(formData.get('type') || 'ebook'); // 'cover' ou 'ebook'

    if (!file) {
      return NextResponse.json({ error: 'Aucun fichier reçu.' }, { status: 400 });
    }

    const bucket = type === 'cover' ? 'cover' : 'digital-files';
    const cleanName = sanitizeFilename(
      file.name || (type === 'cover' ? 'cover.jpg' : 'ebook.pdf')
    );
    const path = `${Date.now()}-${cleanName}`;

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const { error } = await adminDb.storage.from(bucket).upload(path, buffer, {
      contentType: file.type || 'application/octet-stream',
      upsert: false,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    let publicUrl: string | null = null;
    if (type === 'cover') {
      const { data } = adminDb.storage.from(bucket).getPublicUrl(path);
      publicUrl = data.publicUrl;
    }

    const ext = file.name.split('.').pop()?.toLowerCase() || 'pdf';

    return NextResponse.json({
      ok: true,
      bucket,
      path,
      publicUrl,
      fileName: file.name,
      fileSize: file.size,
      fileFormat: ext,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Erreur lors de l’envoi.' },
      { status: 500 }
    );
  }
}
