import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createFedaPayTransaction } from '@/lib/fedapay';
import { getAppUrl } from '@/lib/env';
import { getSiteSettings } from '@/services/storefront.service';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const productSlug = String(body?.productSlug ?? '').trim();
    const customerName = String(body?.customerName ?? '').trim();
    const customerEmail = String(body?.customerEmail ?? '').trim().toLowerCase();

    if (!productSlug || !customerName || !customerEmail || !customerEmail.includes('@')) {
      return NextResponse.json(
        { error: 'Veuillez renseigner votre nom complet et une adresse e-mail valide.' },
        { status: 400 }
      );
    }

    const supabaseServer = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabaseServer.auth.getUser();

    const admin = createSupabaseAdminClient();

    const { data: product, error: productError } = await admin
      .from('products')
      .select('*')
      .eq('slug', productSlug)
      .eq('is_published', true)
      .maybeSingle();

    if (productError || !product) {
      return NextResponse.json(
        { error: 'Produit introuvable ou indisponible.' },
        { status: 404 }
      );
    }

    const settings = await getSiteSettings();
    const amount = Number(product.price);
    const currency = String(product.currency || settings.default_currency || 'XOF');
    const orderNumber = `DM-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;

    const { data: order, error: orderError } = await admin
      .from('orders')
      .insert({
        order_number: orderNumber,
        customer_id: user?.id ?? null,
        customer_email: customerEmail,
        customer_name: customerName,
        subtotal_amount: amount,
        discount_amount: 0,
        total_amount: amount,
        currency,
        status: 'pending',
        delivery_status: 'pending',
      })
      .select('*')
      .single();

    if (orderError || !order) {
      return NextResponse.json(
        { error: 'Impossible de créer la commande pour le moment.' },
        { status: 500 }
      );
    }

    await admin.from('order_items').insert({
      order_id: order.id,
      product_id: product.id,
      product_title_snapshot: product.title,
      product_type_snapshot: product.product_type,
      unit_price: amount,
      quantity: 1,
      total_price: amount,
    });

    const appUrl = getAppUrl();
    const callbackUrl = `${appUrl}/mes-achats?commande=${encodeURIComponent(order.order_number)}&email=${encodeURIComponent(customerEmail)}`;

    const fedapayTx = await createFedaPayTransaction({
      mode: settings.fedapay_mode,
      amount,
      currency,
      description: `${settings.store_name} - ${product.title} (${order.order_number})`,
      callbackUrl,
      customerEmail,
      customerName,
      metadata: {
        order_id: order.id,
        order_number: order.order_number,
        product_id: product.id,
      },
    });

    await admin.from('payments').insert({
      order_id: order.id,
      provider: 'fedapay',
      provider_transaction_id: fedapayTx.transactionId,
      amount,
      currency,
      status: 'initiated',
      raw_payload: {
        payment_url: fedapayTx.paymentUrl,
      },
    });

    return NextResponse.json({
      orderNumber: order.order_number,
      paymentUrl: fedapayTx.paymentUrl,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Erreur inattendue lors du paiement.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
