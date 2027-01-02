// Migration candidate for the existing delete-account Edge Function.
// Deploy only after staging tests; keep verify_jwt enabled.
import { createClient } from 'npm:@supabase/supabase-js@2.106.2';
import { createDeleteAccountHandler, readModernKey } from './handler.ts';

function url(): string {
  const value = Deno.env.get('SUPABASE_URL');
  if (!value) throw new Error('Supabase URL is unavailable');
  return value;
}

const auth = { autoRefreshToken: false, persistSession: false };

Deno.serve(createDeleteAccountHandler({
  async getAuthenticatedId(token) {
    const publishableKey = readModernKey(
      Deno.env.get('SUPABASE_PUBLISHABLE_KEYS'), 'sb_publishable_',
    );
    const client = createClient(url(), publishableKey, { auth });
    const { data, error } = await client.auth.getUser(token);
    return error ? null : data.user?.id ?? null;
  },
  async deleteAuthenticatedUser(uid) {
    // Construct the privileged client only after the user is verified.
    const secretKey = readModernKey(
      Deno.env.get('SUPABASE_SECRET_KEYS'), 'sb_secret_',
      Deno.env.get('ARTEVE_DELETE_ACCOUNT_KEY_NAME') || 'default',
    );
    const admin = createClient(url(), secretKey, { auth });
    const { error } = await admin.auth.admin.deleteUser(uid);
    if (error) throw new Error('Account deletion failed');
  },
}));
