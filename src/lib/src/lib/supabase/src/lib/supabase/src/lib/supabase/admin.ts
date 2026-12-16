import 'server-only';

import { createClient } from '@supabase/supabase-js';
import { getPublicSupabaseConfig, getServiceRoleKey } from '@/lib/env';

let adminClient: ReturnType<typeof createClient> | null = null;

export function createSupabaseAdminClient() {
  if (adminClient) {
    return adminClient;
  }

  const { url } = getPublicSupabaseConfig();
  const serviceRoleKey = getServiceRoleKey();

  adminClient = createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return adminClient;
}
