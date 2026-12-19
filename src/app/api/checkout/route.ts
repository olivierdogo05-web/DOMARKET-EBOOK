import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { productId, email, fullName, phone } = body as {
      productId?: string;
      email?: string;
      fullName?: string;
      phone?: string;
    };

    if (!productId || !email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Veuillez renseigner une adresse e-mail valide.' },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();

    const { data: product, error: productError } = await supabase
      .from('products')
      .select('id, title, price, slug, is_published')
      .eq('id', productId)
      .maybeSingle();

    if (productError || !product || product.is_published === false) {
      return NextResponse.json(
        { error: 'Produit introuvable ou indisponible.' },
        { status: 404 }
      );
    }

    const amount = Number(product.price ?? 0);
    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: 'Prix du produit invalide.' },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = (fullName || 'Client').trim();

    const secretKey = process.env.FEDAPAY_SECRET_KEY?.trim();
    const rawEnv = (
      process.env.FEDAPAY_ENV ||
      process.env.NEXT_PUBLIC_FEDAPAY_ENV ||
      'sandbox'
    )
      .trim()
      .toLowerCase();
    const env = rawEnv === 'live' ? 'live' : 'sandbox';
    const baseApiUrl =
      env === 'live'
        ? 'https://api.fedapay.com/v1'
        : 'https://sandbox-api.fedapay.com/v1';

    if (!secretKey) {
      return NextResponse.json(
        { error: 'Paiement temporairement indisponible (clé FedaPay manquante).' },
        { status: 500 }
      );
    }

    const siteUrl = (
      process.env.NEXT_PUBLIC_SITE_URL || 'https://domarket-ebook.vercel.app'
    )
      .trim()
      .replace(/\/$/, '');

    const nameParts = cleanName.split(/\s+/).filter(Boolean);
    const firstname = nameParts[0] || 'Client';
    const lastname = nameParts.slice(1).join(' ') || 'Domarket';

    const fedaResponse = await fetch(`${baseApiUrl}/transactions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        description: `Achat : ${product.title || 'E-book Domarket'}`,
        amount: Math.round(amount),
        currency: { iso: 'XOF' },
        callback_url: `${siteUrl}/mes-achats?paiement=ok`,
        customer: {
          firstname,
          lastname,
          email: cleanEmail,
          ...(phone?.trim()
            ? { phone_number: { number: phone.trim(), country: 'TG' } }
            : {}),
        },
      }),
    });

    const fedaData = await fedaResponse.json().catch(() => null);

    if (!fedaResponse.ok) {
      return NextResponse.json(
        {
          error:
            fedaData?.message ||
            `Erreur FedaPay (${fedaResponse.status}) lors de la création de transaction.`,
        },
        { status: 502 }
      );
    }

    const transactionId =
      fedaData?.['v1/transaction']?.id ??
      fedaData?.v1?.transaction?.id ??
      fedaData?.transaction?.id ??
      fedaData?.data?.id ??
      fedaData?.id;

    if (!transactionId) {
      const keys = fedaData && typeof fedaData === 'object'
        ? Object.keys(fedaData).join(', ')
        : 'vide';
      return NextResponse.json(
        { error: `Transaction FedaPay créée sans identifiant (clés : ${keys}).` },
        { status: 502 }
      );
    }

    const tokenRes = await fetch(`${baseApiUrl}/transactions/${transactionId}/token`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/json',
      },
    });

    const tokenData = await tokenRes.json().catch(() => null);
    const paymentUrl =
      tokenData?.url ??
      tokenData?.['v1/transaction']?.payment_url ??
      tokenData?.v1?.url ??
      tokenData?.token_url ??
      tokenData?.payment_url;

    if (!tokenRes.ok || !paymentUrl) {
      return NextResponse.json(
        {
          error:
            tokenData?.message ||
            `Impossible de générer le lien FedaPay (${tokenRes.status}).`,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ url: paymentUrl, transactionId });
  } catch (err) {
    const detail =
      err instanceof Error ? err.message : 'Erreur inconnue côté serveur.';
    return NextResponse.json(
      { error: `Détail : ${detail}` },
      { status: 500 }
    );
  }
}
