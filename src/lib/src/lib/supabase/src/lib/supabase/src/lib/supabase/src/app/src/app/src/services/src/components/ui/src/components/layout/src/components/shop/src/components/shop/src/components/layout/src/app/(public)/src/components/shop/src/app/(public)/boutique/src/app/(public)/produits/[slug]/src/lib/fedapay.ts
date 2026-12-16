import 'server-only';

export function getFedaPaySecretKey(): string {
  const key = process.env.FEDAPAY_SECRET_KEY?.trim();
  if (!key) {
    throw new Error('Variable FEDAPAY_SECRET_KEY manquante côté serveur.');
  }
  return key;
}

export function getFedaPayWebhookSecret(): string | null {
  const secret = process.env.FEDAPAY_WEBHOOK_SECRET?.trim();
  return secret || null;
}

export function getFedaPayBaseUrl(mode: 'sandbox' | 'live'): string {
  return mode === 'live'
    ? 'https://api.fedapay.com/v1'
    : 'https://sandbox-api.fedapay.com/v1';
}

export interface CreateFedaPayTransactionInput {
  mode: 'sandbox' | 'live';
  amount: number;
  currency: string;
  description: string;
  callbackUrl: string;
  customerEmail: string;
  customerName: string;
  metadata?: Record<string, unknown>;
}

export interface CreatedFedaPayTransaction {
  transactionId: string;
  paymentUrl: string;
}

export async function createFedaPayTransaction(
  input: CreateFedaPayTransactionInput
): Promise<CreatedFedaPayTransaction> {
  const secretKey = getFedaPaySecretKey();
  const baseUrl = getFedaPayBaseUrl(input.mode);

  const nameParts = input.customerName.trim().split(/\s+/);
  const firstname = nameParts[0] || 'Client';
  const lastname = nameParts.slice(1).join(' ') || 'DOMARKET';

  const txResponse = await fetch(`${baseUrl}/transactions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      description: input.description,
      amount: Math.round(input.amount),
      currency: { iso: input.currency || 'XOF' },
      callback_url: input.callbackUrl,
      customer: {
        firstname,
        lastname,
        email: input.customerEmail,
      },
      custom_metadata: input.metadata ?? {},
    }),
  });

  if (!txResponse.ok) {
    const errorText = await txResponse.text();
    throw new Error(`Erreur FedaPay (création transaction) : ${errorText}`);
  }

  const txJson = await txResponse.json();
  const txObj = txJson?.v1?.transaction ?? txJson?.transaction ?? txJson;
  const transactionId = String(txObj?.id ?? '');

  if (!transactionId) {
    throw new Error('Identifiant de transaction FedaPay manquant.');
  }

  const tokenResponse = await fetch(`${baseUrl}/transactions/${transactionId}/token`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/json',
    },
  });

  if (!tokenResponse.ok) {
    const tokenError = await tokenResponse.text();
    throw new Error(`Erreur FedaPay (génération lien paiement) : ${tokenError}`);
  }

  const tokenJson = await tokenResponse.json();
  const paymentUrl = String(
    tokenJson?.url ??
      tokenJson?.v1?.url ??
      tokenJson?.token?.url ??
      ''
  );

  if (!paymentUrl) {
    throw new Error('URL de paiement FedaPay introuvable.');
  }

  return {
    transactionId,
    paymentUrl,
  };
}
