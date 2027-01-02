const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

type Dependencies = {
  getAuthenticatedId: (token: string) => Promise<string | null>;
  deleteAuthenticatedUser: (id: string) => Promise<void>;
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

export function createDeleteAccountHandler(deps: Dependencies) {
  return async (req: Request): Promise<Response> => {
    if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
    if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

    const match = req.headers.get('Authorization')?.match(/^Bearer\s+(\S+)$/i);
    // A project API key is not a signed-in user's token.
    if (!match || /^sb_(publishable|secret)_/.test(match[1])) {
      return json({ error: 'Not authenticated' }, 401);
    }

    try {
      // The request body cannot choose an account to delete.
      const uid = await deps.getAuthenticatedId(match[1]);
      if (!uid) return json({ error: 'Not authenticated' }, 401);
      await deps.deleteAuthenticatedUser(uid);
      return json({ ok: true, uid });
    } catch {
      // Do not return provider internals, keys or raw authentication errors.
      return json({ error: 'Account deletion failed' }, 500);
    }
  };
}

export function readModernKey(raw: string | undefined, prefix: string, name = 'default'): string {
  const keys: unknown = JSON.parse(raw ?? '{}');
  const key = keys && typeof keys === 'object' && !Array.isArray(keys)
    ? (keys as Record<string, unknown>)[name]
    : undefined;
  if (typeof key !== 'string' || !key.startsWith(prefix) || key.length <= prefix.length) {
    throw new Error('Required Supabase API key is unavailable');
  }
  return key;
}
