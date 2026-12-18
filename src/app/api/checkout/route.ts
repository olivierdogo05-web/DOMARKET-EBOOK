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

    const secretKey = process.env.FEDAPAY_SECRET_KEY;
    const env = process.env.FEDAPAY_ENV === 'live' ? 'live' : 'sandbox';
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
      process.env.NEXT_PUBLIC_SITE_URL ||
      'https://domarket-ebook-repg-7a4vownef-domarket.vercel.app'
    ).replace(/\/$/, '');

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
          firstname: cleanName.split(' ')[0] || 'Client',
          lastname: cleanName.split(' ').slice(1).join(' ') || 'Domarket',
          email: cleanEmail,
          ...(phone ? { phone_number: { number: phone.trim(), country: 'TG' } } : {}),
        },
      }),
    });

    const fedaData = await fedaResponse.json();

    if (!fedaResponse.ok) {
      return NextResponse.json(
        { error: fedaData?.message || 'Erreur lors de la création du paiement FedaPay.' },
        { status: 502 }
      );
    }

    const transactionId =
      fedaData?.v1?.transaction?.id ?? fedaData?.transaction?.id ?? fedaData?.id;

    const tokenRes = await fetch(`${baseApiUrl}/transactions/${transactionId}/token`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/json',
      },
    });

    const tokenData = await tokenRes.json();
    const paymentUrl = tokenData?.url ?? tokenData?.v1?.url ?? tokenData?.token_url;

    if (!tokenRes.ok || !paymentUrl) {
      return NextResponse.json(
        { error: 'Impossible de générer le lien de paiement FedaPay.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ url: paymentUrl, transactionId });
  } catch {
    return NextResponse.json(
      { error: 'Une erreur est survenue. Veuillez réessayer.' },
      { status: 500 }
    );
  }
}
