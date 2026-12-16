import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { getFedaPayBaseUrl, getFedaPaySecretKey } from '@/lib/fedapay';
import { getSiteSettings } from '@/services/storefront.service';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: 'Payload invalide' }, { status: 400 });
    }

    const entity = body?.entity ?? body?.data ?? body?.transaction ?? body;
    const transactionId = String(
      entity?.id ?? body?.transaction_id ?? body?.id ?? ''
    ).trim();

    if (!transactionId) {
      return NextResponse.json({ received: true, ignored: true });
    }

    const settings = await getSiteSettings();
    const secretKey = getFedaPaySecretKey();
    const baseUrl = getFedaPayBaseUrl(settings.fedapay_mode);

    // Vérification directe auprès de l'API FedaPay pour éviter toute falsification
    const verifyRes = await fetch(`${baseUrl}/transactions/${transactionId}`, {
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/json',
      },
    });

    if (!verifyRes.ok) {
      return NextResponse.json(
        { error: 'Impossible de vérifier la transaction auprès de FedaPay.' },
        { status: 502 }
      );
    }

    const verifyJson = await verifyRes.json();
    const tx = verifyJson?.v1?.transaction ?? verifyJson?.transaction ?? verifyJson;
    const status = String(tx?.status ?? '').toLowerCase();

    const admin = createSupabaseAdminClient();

    const { data: paymentRow } = await admin
      .from('payments')
      .select('*')
      .eq('provider', 'fedapay')
      .eq('provider_transaction_id', transactionId)
      .maybeSingle();

    const metadataOrderId =
      tx?.custom_metadata?.order_id ??
      entity?.custom_metadata?.order_id ??
      paymentRow?.order_id ??
      null;

    if (!metadataOrderId) {
      return NextResponse.json({ received: true });
    }

    const isApproved =
      status === 'approved' || status === 'transferred' || status === 'completed';

    const mappedPaymentStatus = isApproved
      ? 'approved'
      : status === 'declined'
        ? 'declined'
        : status === 'cancelled' || status === 'canceled'
          ? 'cancelled'
          : status === 'refunded'
            ? 'refunded'
            : 'pending';

    if (paymentRow) {
      await admin
        .from('payments')
        .update({
          status: mappedPaymentStatus,
          raw_payload: tx,
          updated_at: new Date().toISOString(),
        })
        .eq('id', paymentRow.id);
    }

    if (isApproved) {
      const nowIso = new Date().toISOString();

      const { data: existingOrder } = await admin
        .from('orders')
        .select('id, status, delivery_status')
        .eq('id', metadataOrderId)
        .maybeSingle();

      await admin
        .from('orders')
        .update({
          status: 'paid',
          delivery_status: 'delivered',
          paid_at: nowIso,
          delivered_at: nowIso,
          updated_at: nowIso,
        })
        .eq('id', metadataOrderId);

      if (existingOrder && existingOrder.status !== 'paid') {
        const { data: items } = await admin
          .from('order_items')
          .select('product_id, quantity')
          .eq('order_id', metadataOrderId);

        for (const item of items ?? []) {
          if (item.product_id) {
            const { data: prod } = await admin
              .from('products')
              .select('sales_count')
              .eq('id', item.product_id)
              .maybeSingle();

            if (prod) {
              await admin
                .from('products')
                .update({
                  sales_count: Number(prod.sales_count ?? 0) + Number(item.quantity ?? 1),
                })
                .eq('id', item.product_id);
            }
          }
        }
      }
    }

    return NextResponse.json({ received: true, status: mappedPaymentStatus });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Erreur interne du webhook FedaPay.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
