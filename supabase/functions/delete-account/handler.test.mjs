import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDeleteAccountHandler, readModernKey } from './handler.ts';

function setup(id = 'verified-user', fail = false) {
  const seen = { tokens: [], deleted: [] };
  const handler = createDeleteAccountHandler({
    async getAuthenticatedId(token) { seen.tokens.push(token); return id; },
    async deleteAuthenticatedUser(id) {
      seen.deleted.push(id);
      if (fail) throw Error('Sensitive provider details');
    },
  });
  const request = (method, auth, body) => handler(new Request('https://example.invalid/delete-account', {
    method, headers: auth ? { Authorization: auth } : {},
    ...(body ? { body: JSON.stringify(body) } : {}),
  }));
  return { request, seen };
}

test('OPTIONS succeeds without auth or deletion', async () => {
  const { request, seen } = setup();
  assert.equal((await request('OPTIONS')).status, 200);
  assert.deepEqual(seen.deleted, []);
});
test('non-POST is rejected without any privileged call', async () => {
  const { request, seen } = setup();
  assert.equal((await request('GET', 'Bearer abc')).status, 405);
  assert.deepEqual(seen, { tokens: [], deleted: [] });
});
for (const authorization of [undefined, 'Basic abc', 'Bearer', 'Bearer sb_publishable_placeholder', 'Bearer sb_secret_placeholder']) {
  test('reject invalid or non-user authorization: ' + String(authorization), async () => {
    const { request, seen } = setup();
    assert.equal((await request('POST', authorization)).status, 401);
    assert.deepEqual(seen, { tokens: [], deleted: [] });
  });
}
test('unverified token never deletes an account', async () => {
  const { request, seen } = setup(null);
  assert.equal((await request('POST', 'Bearer bad-token')).status, 401);
  assert.deepEqual(seen.deleted, []);
});
test('only verified caller is deleted, ignoring arbitrary request body id', async () => {
  const { request, seen } = setup();
  const res = await request('POST', 'Bearer verified-token', { uid: 'other-user' });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, uid: 'verified-user' });
  assert.deepEqual(seen, { tokens: ['verified-token'], deleted: ['verified-user'] });
});
test('internal failures do not leak details', async () => {
  const { request } = setup('verified-user', true);
  const res = await request('POST', 'Bearer verified-token');
  assert.equal(res.status, 500);
  assert.deepEqual(await res.json(), { error: 'Account deletion failed' });
});
test('key dictionary selects exactly the requested modern key', () => {
  assert.equal(readModernKey('{"default":"sb_publishable_placeholder"}', 'sb_publishable_'), 'sb_publishable_placeholder');
  assert.equal(readModernKey('{"default":"sb_secret_other","edge":"sb_secret_placeholder"}', 'sb_secret_', 'edge'), 'sb_secret_placeholder');
});
test('missing, malformed or legacy keys fail closed', () => {
  for (const raw of [undefined, '', 'not-json', 'null', '[]', '{}', '{"default":"legacy-jwt"}', '{"default":"sb_secret_"}', '{"default":"sb_publishable_placeholder"}']) {
    assert.throws(() => readModernKey(raw, 'sb_secret_'));
  }
});
