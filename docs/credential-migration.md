# Arteve — credential migration release gate

Status as of 2027-01-02: **staged, not cleared for production**.

## Recorded evidence
- Both musician and organizer Vercel checks on the December development commit were successful. That does not demonstrate redeployment using the newly saved preview variables.
- Both projects have branch-specific preview key replacements intended for develop. Existing production credentials are still in use until proven otherwise. Preserve the environment variable names expected by existing application code.
- Supabase has one active Edge Function, delete-account (version 3, JWT verification enabled), whose current code reads the legacy anon and service-role variables.
- The new source in supabase/functions/delete-account is a migration candidate, not the live function. It reads modern key dictionaries, authenticates the user's access token with Auth, and never accepts a user ID from the body. The default secret key is the fallback for selecting a modern named key, not a legacy-key fallback. Set ARTEVE_DELETE_ACCOUNT_KEY_NAME to a dedicated modern key name for independent rotation if desired.
- No references to the checked key names or HTTP invocation patterns appeared in public/private Postgres function source in a read-only metadata scan. This is not proof that cron/webhooks, workflow credentials or external clients have no legacy dependencies.
- Security advisor: all 19 visible public base tables have RLS; both public views are security_invoker. Advisor warnings remain for GraphQL schema visibility (not proof of row access), three executable SECURITY DEFINER routines, and leaked-password protection. Review least-privilege access and test participant isolation; do not blindly revoke privileges used by live triggers or clients.

## Preview validation
1. In each Vercel project, verify the develop-specific Preview variables and redeploy with current settings (no need to merge to main). Confirm the deployment is Preview and the new build corresponds to the correct commit. Never print secret values.
2. In each fresh Preview: test logged-out landing, valid/invalid login, musician/organizer role separation, password reset, and read/write operations on disposable test records. Test application, acceptance/booking, private chat, storage upload, and verify cross-user authorization with distinct test accounts. Do not use real-user accounts or send external emails.
3. Check server operation paths using privileged keys only on the server. Test PWA reload/cache; old bundles may still reference legacy public keys.
4. Record pass/fail and deployment IDs before applying any production settings.

## Edge Function validation
- Confirm SUPABASE_PUBLISHABLE_KEYS and SUPABASE_SECRET_KEYS are present in Edge Functions > Secrets, without copying their values into logs/chat/repo.
- Run from the repository root: node --test supabase/functions/delete-account/handler.test.mjs (Node 24; mock-based, does not contact Supabase).
- Use a local Supabase stack or separately named test function on a staging project. Keep JWT verification enabled. Confirm unauthorized calls, including API-key-only calls, are rejected.
- With expendable QA accounts only, verify self-deletion and ensure no other account is deleted even if the body supplies a different ID. Verify dependent data handling and session invalidation in the application. Test both app clients. Check existing storage objects/FKs that may prevent hard deletion.
- Only after approval and successful integration testing, deploy the candidate to delete-account with verify_jwt=true. Record the current live version/source first for rollback. Run controlled production smoke tests.
- This file adds no automated Edge Function deployment.

## Production cutover
- Prepare separate modern secret keys for the two production app servers. Use the modern publishable key on browser clients. Treat previously exposed privileged credentials as compromised until deactivated; do not paste them in tickets.
- Rotate SENTRY_AUTH_TOKEN separately with the minimum required scope, update the two projects, and test source-map upload/builds before revoking the old token.
- Audit all local environment files, n8n credentials, CI, scripts, scheduled jobs, webhooks, installed PWA/browser cache and other integrations for legacy consumers. Update each; verify tests again after new deployments.
- Confirm the live Edge Function uses modern keys, verify production sign-in, bookings, messages and account deletion, and only then disable legacy anon/service_role API keys in the dashboard. Do not rotate the JWT signing secret as part of this operation without a separate plan.
- If errors appear, halt the rollout and resolve the dependency. Restore the previous known-good deployment/function only if necessary; reactivating legacy keys should be an emergency decision because of possible exposure.

References:
- https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys
- https://supabase.com/docs/guides/functions/secrets
- https://supabase.com/docs/guides/functions/auth
